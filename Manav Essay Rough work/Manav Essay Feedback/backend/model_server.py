#!/usr/bin/env python3
"""
Alternative model server for Essay Feedback Tool.
This can work with Ollama or provide enhanced demo responses.
"""

import json
import requests
import os
import sys
from typing import Dict, Any, Optional

def call_ollama(prompt: str, model: str = "llama2") -> Optional[str]:
    """Call Ollama API if available."""
    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": model,
                "prompt": prompt,
                "stream": False
            },
            timeout=30
        )
        if response.status_code == 200:
            return response.json().get("response", "")
        else:
            print(f"Ollama API error: {response.status_code}", file=sys.stderr)
            return None
    except requests.exceptions.RequestException as e:
        print(f"Ollama not available: {e}", file=sys.stderr)
        return None

def enhanced_demo_response(essay: str) -> Dict[str, Any]:
    """Generate an enhanced demo response based on the essay content."""
    
    # Simple analysis based on essay length and content
    word_count = len(essay.split())
    sentences = essay.split('.')
    paragraphs = essay.split('\n\n')
    
    feedback = {
        "model": "enhanced-demo",
        "demo": True,
        "grammar": [],
        "structure": [],
        "tone": [],
        "score": 75,
        "overall_feedback": "This is a demo analysis. Install a local model for real feedback."
    }
    
    # Grammar feedback based on common patterns
    if "its" in essay.lower() and "it's" not in essay.lower():
        feedback["grammar"].append({
            "issue": "Its vs It's",
            "suggestion": "Use 'it's' when you mean 'it is' and 'its' for possession."
        })
    
    if "there" in essay.lower() and "their" in essay.lower():
        feedback["grammar"].append({
            "issue": "There vs Their",
            "suggestion": "Check usage of 'there' (location) vs 'their' (possession)."
        })
    
    # Structure feedback
    if len(paragraphs) < 3:
        feedback["structure"].append({
            "issue": "Paragraph structure",
            "suggestion": "Consider breaking your essay into more paragraphs for better readability."
        })
    
    if word_count < 100:
        feedback["structure"].append({
            "issue": "Essay length",
            "suggestion": "Your essay is quite short. Consider adding more details and examples."
        })
    elif word_count > 1000:
        feedback["structure"].append({
            "issue": "Essay length",
            "suggestion": "Your essay is quite long. Consider being more concise."
        })
    
    # Tone feedback
    if any(word in essay.lower() for word in ["awesome", "cool", "guy", "stuff"]):
        feedback["tone"].append({
            "issue": "Informal language",
            "suggestion": "Use more formal vocabulary appropriate for academic writing."
        })
    
    # Adjust score based on analysis
    if len(feedback["grammar"]) == 0:
        feedback["score"] += 10
    if len(feedback["structure"]) == 0:
        feedback["score"] += 10
    if len(feedback["tone"]) == 0:
        feedback["score"] += 5
    
    feedback["score"] = min(95, feedback["score"])
    
    return feedback

def analyze_essay(essay: str, mode: str = "auto") -> Dict[str, Any]:
    """Analyze essay using available methods."""
    
    # Try Ollama first if available
    if mode in ["auto", "ollama"]:
        prompt = f"""You are an expert writing coach. Analyze this essay for grammar, structure, and tone.
Provide feedback in this JSON format:
{{
  "grammar": [{{"issue": "description", "suggestion": "fix"}}],
  "structure": [{{"issue": "description", "suggestion": "fix"}}],
  "tone": [{{"issue": "description", "suggestion": "fix"}}],
  "score": 85,
  "overall_feedback": "Brief assessment"
}}

Essay: {essay}"""

        ollama_response = call_ollama(prompt)
        if ollama_response:
            try:
                # Try to extract JSON from response
                import re
                json_match = re.search(r'\{.*\}', ollama_response, re.DOTALL)
                if json_match:
                    parsed = json.loads(json_match.group())
                    return {
                        "model": "ollama",
                        "analysis": parsed
                    }
            except json.JSONDecodeError:
                pass
    
    # Fall back to enhanced demo
    return enhanced_demo_response(essay)

if __name__ == "__main__":
    # Read from stdin for compatibility with existing server
    try:
        raw = sys.stdin.read()
        data = json.loads(raw)
        essay = data.get('essay', '').strip()
        mode = data.get('mode', 'auto')
        
        if not essay:
            print(json.dumps({"error": "no essay provided"}))
            sys.exit(1)
        
        result = analyze_essay(essay, mode)
        print(json.dumps(result))
        
    except Exception as e:
        print(json.dumps({"error": "exception", "detail": str(e)}))
        sys.exit(1)
