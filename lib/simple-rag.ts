import knowledgeBase from '@/data/techcorp-knowledge-base.json';

interface Document {
  id: string;
  category: string;
  title: string;
  content: string;
  keywords: string[];
}

interface SearchResult {
  document: Document;
  score: number;
}

class SimpleRAG {
  private documents: Document[];
  
  constructor() {
    this.documents = knowledgeBase.documents as Document[];
  }

  /**
   * Simple keyword-based search with scoring
   */
  private searchDocuments(query: string, topK: number = 3): SearchResult[] {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);
    
    // Score each document based on keyword matches
    const scoredDocs = this.documents.map(doc => {
      let score = 0;
      
      // Check title matches (higher weight)
      const titleLower = doc.title.toLowerCase();
      queryWords.forEach(word => {
        if (titleLower.includes(word)) score += 3;
      });
      
      // Check content matches
      const contentLower = doc.content.toLowerCase();
      queryWords.forEach(word => {
        if (contentLower.includes(word)) score += 1;
      });
      
      // Check keyword matches (higher weight)
      doc.keywords.forEach(keyword => {
        queryWords.forEach((word: string) => {
          if (keyword.includes(word) || word.includes(keyword)) score += 2;
        });
      });
      
      // Boost score for exact phrase matches
      if (contentLower.includes(queryLower)) score += 5;
      if (titleLower.includes(queryLower)) score += 10;
      
      return { document: doc, score };
    });
    
    // Sort by score and return top K
    return scoredDocs
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  /**
   * Generate a response based on the query and retrieved documents
   */
  public async generateResponse(query: string): Promise<{
    response: string;
    sources: string[];
    confidence: number;
  }> {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);
    
    // Search for relevant documents
    const searchResults = this.searchDocuments(query, 3);
    
    if (searchResults.length === 0) {
      return {
        response: "I'm sorry, I don't have information about that in my knowledge base. Could you please ask about TechCorp's products, team, financials, or company information?",
        sources: [],
        confidence: 0.1
      };
    }
    
    // Extract the most relevant information
    const topResult = searchResults[0];
    const sources = searchResults.map(r => r.document.title);
    
    // Calculate confidence based on score
    const maxScore = queryLower.split(/\s+/).length * 10; // Theoretical max score
    const confidence = Math.min(topResult.score / maxScore, 1);
    
    // Generate contextual response based on query type
    let response = "";
    
    // Handle specific query patterns
    if (queryLower.includes("who") && queryLower.includes("ceo")) {
      response = "Sarah Johnson is the CEO of TechCorp Industries. She has 20 years of experience in tech and previously served as VP at Google.";
    } else if (queryLower.includes("who") && queryLower.includes("founded")) {
      response = "TechCorp Industries was founded in 2015 by Sarah Johnson and Michael Chen.";
    } else if (queryLower.includes("how many") && queryLower.includes("employee")) {
      response = "TechCorp Industries currently employs over 5,000 people worldwide.";
    } else if (queryLower.includes("where") && (queryLower.includes("headquarters") || queryLower.includes("located"))) {
      response = "TechCorp's headquarters is located in San Francisco, California, with additional offices in New York, London, Tokyo, and Singapore.";
    } else if (queryLower.includes("revenue") || queryLower.includes("financial")) {
      response = "TechCorp achieved record revenue of $2.5 billion in 2024, representing 45% year-over-year growth. We're on track to reach $4 billion revenue by 2025.";
    } else if (queryLower.includes("product") || queryLower.includes("what") && queryLower.includes("sell")) {
      response = "TechCorp offers three main products: CloudSync Pro for cloud data synchronization, our AI Assistant Platform for custom business AI agents, and SecureVault Enterprise for zero-trust security. These solutions serve over 10,000 enterprise customers worldwide.";
    } else if (queryLower.includes("cloudsync")) {
      response = "CloudSync Pro is our flagship cloud synchronization platform that enables seamless data management across multiple cloud providers. It features real-time synchronization, end-to-end encryption, and supports over 20 cloud platforms. Pricing starts at $99 per month for small teams.";
    } else if (queryLower.includes("ai assistant") || queryLower.includes("ai platform")) {
      response = "Our AI Assistant Platform enables businesses to create custom AI agents for customer service, sales, and internal operations. It supports 40+ languages, integrates with popular CRM systems, and has helped our clients reduce customer service costs by an average of 60%.";
    } else if (queryLower.includes("securevault") || queryLower.includes("security")) {
      response = "SecureVault Enterprise is our zero-trust security solution that provides identity management, multi-factor authentication, and compliance reporting for GDPR, HIPAA, and SOC 2. It's used by 40% of Fortune 500 companies and protects over 50 million user accounts.";
    } else if (queryLower.includes("support") || queryLower.includes("help")) {
      response = "We offer 24/7 customer support through phone, email, and live chat. Enterprise customers get dedicated account managers and guaranteed 1-hour response times for critical issues. Our support team maintains a 95% customer satisfaction rating.";
    } else if (queryLower.includes("price") || queryLower.includes("cost")) {
      const productsInfo = searchResults.find(r => r.document.content.includes("pricing") || r.document.content.includes("$"));
      if (productsInfo) {
        response = `Regarding pricing: ${productsInfo.document.content.match(/(?:Pricing|costs?|priced?).*?(?:\.|$)/i)?.[0] || "Please contact our sales team for detailed pricing information."}`;
      } else {
        response = "For detailed pricing information, please contact our sales team. We offer flexible pricing plans for all our products, from small teams to enterprise licenses.";
      }
    } else if (queryLower.includes("work") || queryLower.includes("career") || queryLower.includes("job")) {
      response = "TechCorp offers an amazing work environment with competitive salaries, comprehensive health benefits, unlimited PTO, and $5,000 annual learning budgets. We support remote work for 80% of positions and have a 4.8/5 Glassdoor rating.";
    } else {
      // Default to using the top search result
      const content = topResult.document.content;
      // Extract the most relevant sentence
      const sentences = content.split('. ');
      const relevantSentence = sentences.find(s => 
        queryWords.some((word: string) => s.toLowerCase().includes(word))
      ) || sentences[0];
      
      response = `Based on our ${topResult.document.category.toLowerCase()}: ${relevantSentence}.`;
      
      // Add additional context if available
      if (searchResults.length > 1) {
        response += ` Additionally, ${searchResults[1].document.content.split('. ')[0]}.`;
      }
    }
    
    return {
      response,
      sources,
      confidence
    };
  }

  /**
   * Get a welcome message
   */
  public getWelcomeMessage(): string {
    return "Hello! I'm the TechCorp virtual assistant. I can help you with information about our company, products like CloudSync Pro and SecureVault Enterprise, our leadership team, financial performance, and more. What would you like to know?";
  }

  /**
   * Get suggested questions
   */
  public getSuggestedQuestions(): string[] {
    return [
      "What products does TechCorp offer?",
      "Who is the CEO of TechCorp?",
      "How many employees does TechCorp have?",
      "What is CloudSync Pro?",
      "Tell me about your AI platform",
      "What are TechCorp's revenues?",
      "Where is TechCorp headquartered?",
      "What security solutions do you provide?",
      "How can I contact support?",
      "What makes TechCorp a great place to work?"
    ];
  }
}

// Export a singleton instance
export const simpleRAG = new SimpleRAG();