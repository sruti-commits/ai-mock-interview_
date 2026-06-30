import google.generativeai as genai
import os
import json
import re
from django.conf import settings

# Configure Gemini API
genai.configure(api_key=settings.GEMINI_API_KEY)

# Use the latest model
model = genai.GenerativeModel('gemini-1.5-pro-latest')

def generate_interview_questions(role, experience_level, num_questions=3):
    """
    Generates technical interview questions based on role and experience.
    Returns a list of dictionaries with 'question' and 'topic'.
    """
    prompt = f"""
    You are an expert technical interviewer. Generate {num_questions} interview questions for a {experience_level} {role}.
    The questions should assess technical skills and problem-solving abilities appropriate for this level.
    
    Return the response as a JSON array of objects, where each object has two keys:
    "topic": A short phrase describing the topic of the question (e.g., "System Design", "React Hooks").
    "question": The actual interview question.
    
    Ensure the output is valid JSON and nothing else. Do not wrap in Markdown.
    """
    
    try:
        response = model.generate_content(prompt)
        
        try:
            content = response.text.strip()
        except ValueError:
            # Handle the case where the response was blocked by safety filters
            error_details = []
            if getattr(response, 'prompt_feedback', None):
                error_details.append(f"Prompt blocked: {response.prompt_feedback}")
            for candidate in getattr(response, 'candidates', []):
                error_details.append(f"Candidate finish reason: {candidate.finish_reason}")
            raise Exception("Response blocked by safety filters: " + "; ".join(error_details))

        # Clean up if markdown block is used
        json_match = re.search(r'```(?:json)?\s*(.*?)\s*```', content, re.DOTALL)
        if json_match:
            content = json_match.group(1).strip()
        else:
            # Try to extract just the array if there is extra text
            arr_match = re.search(r'(\[.*\])', content, re.DOTALL)
            if arr_match:
                content = arr_match.group(1).strip()
            
        questions = json.loads(content)
        return questions
    except Exception as e:
        print(f"Error generating questions: {e}")
        # Fallback questions if API fails
        return [
            {"topic": "General Technical", "question": f"Can you describe a challenging problem you solved as a {role}?"},
            {"topic": "Problem Solving", "question": f"How do you approach debugging a complex issue in production? (API Error: {str(e)})"},
            {"topic": "Architecture", "question": "Describe the architecture of a system you recently worked on."}
        ]

def evaluate_answer(question, answer, role, experience_level):
    """
    Evaluates a user's answer to an interview question.
    Returns feedback and a score out of 10.
    """
    prompt = f"""
    You are an expert technical interviewer evaluating a candidate for a {experience_level} {role} position.
    
    Question asked: "{question}"
    Candidate's answer: "{answer}"
    
    Evaluate the answer based on correctness, clarity, depth of knowledge, and relevance to the role and experience level.
    
    Return the response as a JSON object with the following keys:
    "score": An integer from 1 to 10 rating the answer.
    "feedback": Constructive feedback explaining what was good and what could be improved.
    "ideal_answer": A brief summary of what an ideal answer should include.
    
    Ensure the output is valid JSON and nothing else. Do not wrap in Markdown.
    """
    
    try:
        response = model.generate_content(prompt)
        
        try:
            content = response.text.strip()
        except ValueError:
            # Handle the case where the response was blocked by safety filters
            error_details = []
            if getattr(response, 'prompt_feedback', None):
                error_details.append(f"Prompt blocked: {response.prompt_feedback}")
            for candidate in getattr(response, 'candidates', []):
                error_details.append(f"Candidate finish reason: {candidate.finish_reason}")
            raise Exception("Response blocked by safety filters: " + "; ".join(error_details))

        # Clean up if markdown block is used
        json_match = re.search(r'```(?:json)?\s*(.*?)\s*```', content, re.DOTALL)
        if json_match:
            content = json_match.group(1).strip()
        else:
            # Try to extract just the object if there is extra text
            obj_match = re.search(r'(\{.*\})', content, re.DOTALL)
            if obj_match:
                content = obj_match.group(1).strip()
            
        evaluation = json.loads(content)
        
        # Ensure the evaluation has the expected keys
        if "score" not in evaluation: evaluation["score"] = 5
        if "feedback" not in evaluation: evaluation["feedback"] = "Feedback generated but in incorrect format."
        if "ideal_answer" not in evaluation: evaluation["ideal_answer"] = "No ideal answer provided."
        
        return evaluation
    except Exception as e:
        print(f"Error evaluating answer: {e}")
        return {
            "score": 5,
            "feedback": f"Unable to evaluate at this time due to an error: {str(e)}",
            "ideal_answer": "An ideal answer would directly address the core concepts of the question with examples."
        }
