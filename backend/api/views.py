from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.conf import settings
from .serializers import UserSerializer
from .gemini import generate_interview_questions, evaluate_answer
import uuid
from datetime import datetime

if hasattr(settings, 'MONGO_DB') and settings.MONGO_DB is not None:
    interviews_collection = settings.MONGO_DB['interviews']
else:
    interviews_collection = None

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({"message": "User created successfully", "user_id": user.id}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def start_interview(request):
    if interviews_collection is None:
        return Response({"error": "Database not configured"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    role = request.data.get('role', 'Software Engineer')
    experience_level = request.data.get('experience_level', 'Mid-Level')
    
    # Generate questions using Gemini
    questions_data = generate_interview_questions(role, experience_level, num_questions=3)
    
    # Prepare questions with tracking
    questions = []
    for q in questions_data:
        questions.append({
            "id": str(uuid.uuid4()),
            "topic": q.get('topic', 'General'),
            "question": q.get('question', ''),
            "answer": None,
            "evaluation": None
        })

    interview_id = str(uuid.uuid4())
    interview_doc = {
        "_id": interview_id,
        "user_id": request.user.id,
        "role": role,
        "experience_level": experience_level,
        "status": "in_progress",
        "created_at": datetime.utcnow(),
        "questions": questions,
        "current_question_index": 0
    }
    
    interviews_collection.insert_one(interview_doc)
    
    # Return interview info and first question
    return Response({
        "interview_id": interview_id,
        "role": role,
        "experience_level": experience_level,
        "current_question_index": 0,
        "total_questions": len(questions),
        "current_question": questions[0]
    }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_answer(request, interview_id):
    if interviews_collection is None:
        return Response({"error": "Database not configured"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    answer_text = request.data.get('answer')
    if not answer_text:
        return Response({"error": "Answer is required"}, status=status.HTTP_400_BAD_REQUEST)

    # Find interview
    interview = interviews_collection.find_one({"_id": interview_id, "user_id": request.user.id})
    if not interview:
        return Response({"error": "Interview not found"}, status=status.HTTP_404_NOT_FOUND)
        
    if interview.get('status') == 'completed':
        return Response({"error": "Interview is already completed"}, status=status.HTTP_400_BAD_REQUEST)

    current_idx = interview.get('current_question_index', 0)
    questions = interview.get('questions', [])
    
    if current_idx >= len(questions):
        return Response({"error": "No more questions"}, status=status.HTTP_400_BAD_REQUEST)

    current_question = questions[current_idx]
    
    # Evaluate answer with Gemini
    evaluation = evaluate_answer(
        question=current_question['question'],
        answer=answer_text,
        role=interview.get('role'),
        experience_level=interview.get('experience_level')
    )
    
    # Update question with answer and evaluation
    current_question['answer'] = answer_text
    current_question['evaluation'] = evaluation
    
    # Move to next question
    next_idx = current_idx + 1
    status_str = "in_progress"
    
    if next_idx >= len(questions):
        status_str = "completed"
        
    # Update DB
    interviews_collection.update_one(
        {"_id": interview_id},
        {
            "$set": {
                "questions": questions,
                "current_question_index": next_idx,
                "status": status_str,
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    response_data = {
        "evaluation": evaluation,
        "status": status_str,
        "next_question_index": next_idx,
    }
    
    if status_str == "in_progress":
        response_data["next_question"] = questions[next_idx]
        
    return Response(response_data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_interview(request, interview_id):
    if interviews_collection is None:
        return Response({"error": "Database not configured"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    interview = interviews_collection.find_one({"_id": interview_id, "user_id": request.user.id})
    if not interview:
        return Response({"error": "Interview not found"}, status=status.HTTP_404_NOT_FOUND)
        
    # Convert dates to ISO format for JSON serialization
    if 'created_at' in interview:
        interview['created_at'] = interview['created_at'].isoformat()
    if 'updated_at' in interview:
        interview['updated_at'] = interview['updated_at'].isoformat()
        
    return Response(interview)
