"""
Prompt templates for Study Notes Generator
"""


class PromptTemplates:
    """Prompt templates for different processing stages"""
    
    @staticmethod
    def chunk_summary_prompt(chunk_text: str, chunk_id: str) -> str:
        """
        Prompt for summarizing a text chunk
        
        Args:
            chunk_text: Text content of the chunk
            chunk_id: Chunk identifier
            
        Returns:
            Formatted prompt
        """
        return f"""You are an expert at creating structured study notes from academic documents. Your task is to summarize the following text chunk and extract key information in a structured format.

Text Chunk (ID: {chunk_id}):
{chunk_text}

Please create a comprehensive summary that includes:

1. **Main Topics**: Identify the primary subjects or themes discussed
2. **Key Concepts**: Extract important definitions, principles, or concepts
3. **Important Details**: Note significant facts, figures, or examples
4. **Connections**: Identify relationships between ideas or concepts
5. **Questions Raised**: Note any questions or areas that need clarification

Format your response as structured markdown with clear headings and bullet points. Be concise but thorough, and maintain academic accuracy.

Summary:"""

    @staticmethod
    def verifier_prompt(summary: str, original_text: str) -> str:
        """
        Prompt for verifying summary claims against original text
        
        Args:
            summary: Generated summary
            original_text: Original chunk text
            
        Returns:
            Formatted prompt
        """
        return f"""You are a fact-checker verifying the accuracy of a summary against the original source text. Your task is to evaluate each claim in the summary and determine if it is supported by the original text.

Original Text:
{original_text}

Summary to Verify:
{summary}

For each claim or statement in the summary, please:
1. Identify if it is supported by the original text
2. Mark it as ✅ SUPPORTED or ❌ UNSUPPORTED
3. Provide a brief explanation for your assessment

Format your response as:
- ✅ Claim 1: [explanation]
- ❌ Claim 2: [explanation]

Verification Results:"""

    @staticmethod
    def aggregation_prompt(chunk_summaries: list, document_title: str = "Document") -> str:
        """
        Prompt for aggregating chunk summaries into final notes
        
        Args:
            chunk_summaries: List of chunk summary dictionaries
            document_title: Title of the document
            
        Returns:
            Formatted prompt
        """
        # Combine all summaries
        combined_summaries = "\n\n".join([
            f"--- Chunk {i+1} ---\n{summary['summary']}"
            for i, summary in enumerate(chunk_summaries)
        ])
        
        return f"""You are an expert at creating comprehensive study notes from multiple document sections. Your task is to synthesize the following chunk summaries into a cohesive, well-structured study guide.

Document: {document_title}

Chunk Summaries:
{combined_summaries}

Please create a comprehensive study guide that:

1. **Organizes Information Logically**: Group related concepts and topics together
2. **Eliminates Redundancy**: Remove duplicate information across chunks
3. **Maintains Accuracy**: Only include information that appears in the summaries
4. **Uses Clear Structure**: Use markdown formatting with headers, bullet points, and sections
5. **Highlights Key Points**: Emphasize important concepts and definitions
6. **Creates Connections**: Show relationships between different topics

Format your response as a well-structured markdown document with:
- Clear section headers
- Bullet points for key concepts
- Definitions where appropriate
- Summary sections for major topics

Study Guide:"""

    @staticmethod
    def final_verification_prompt(final_notes: str, chunk_summaries: list) -> str:
        """
        Prompt for final verification of aggregated notes
        
        Args:
            final_notes: Final aggregated notes
            chunk_summaries: List of chunk summaries for reference
            
        Returns:
            Formatted prompt
        """
        # Create a reference of all verified claims
        verified_claims = []
        for summary in chunk_summaries:
            if 'verification' in summary:
                verified_claims.extend(summary['verification'].get('supported_claims', []))
        
        verified_text = "\n".join([f"- {claim}" for claim in verified_claims[:10]])  # Limit for prompt size
        
        return f"""You are performing a final verification of study notes against the verified claims from the source material. Your task is to ensure the final notes only contain information that was verified as supported.

Verified Claims from Source:
{verified_text}

Final Study Notes:
{final_notes}

Please review the final notes and:
1. Identify any claims that may not be supported by the verified source material
2. Mark any unsupported claims with [UNVERIFIED]
3. Suggest corrections or clarifications where needed
4. Ensure the notes maintain academic accuracy

Verification Report:"""
