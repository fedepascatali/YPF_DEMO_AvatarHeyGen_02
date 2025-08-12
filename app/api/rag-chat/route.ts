import { NextRequest, NextResponse } from 'next/server';
import { simpleRAG } from '@/lib/simple-rag';

// Configure your RAG backend endpoint here
const USE_SIMPLE_RAG = process.env.USE_SIMPLE_RAG !== 'false'; // Default to true
const RAG_BACKEND_URL = process.env.RAG_BACKEND_URL || 'http://localhost:8000/api/chat';
const RAG_API_KEY = process.env.RAG_API_KEY;

export async function POST(request: NextRequest) {
  let message = '';
  let context = {};
  
  try {
    const body = await request.json();
    message = body.message || '';
    context = body.context || {};

    // Use simple RAG if enabled or if external RAG is not configured
    if (USE_SIMPLE_RAG || !RAG_BACKEND_URL.includes('localhost:8000')) {
      console.log('Using simple RAG for query:', message);
      
      // Use the built-in simple RAG
      const ragResponse = await simpleRAG.generateResponse(message);
      
      return NextResponse.json({
        response: ragResponse.response,
        sources: ragResponse.sources,
        confidence: ragResponse.confidence,
        usingSimpleRAG: true,
      });
    }

    // Otherwise, call external RAG backend
    const ragResponse = await fetch(RAG_BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(RAG_API_KEY && { 'Authorization': `Bearer ${RAG_API_KEY}` }),
      },
      body: JSON.stringify({
        query: message,
        context: context,
        // Add any additional parameters your RAG backend needs
      }),
    });

    if (!ragResponse.ok) {
      throw new Error(`RAG backend error: ${ragResponse.statusText}`);
    }

    const ragData = await ragResponse.json();
    
    // Return the RAG response
    // Adjust the response structure based on your RAG backend's format
    return NextResponse.json({
      response: ragData.answer || ragData.response,
      sources: ragData.sources || [],
      confidence: ragData.confidence || 1.0,
      usingSimpleRAG: false,
    });
  } catch (error) {
    console.error('Error calling RAG backend:', error);
    
    // Fallback to simple RAG on error
    console.log('Falling back to simple RAG due to error');
    const fallbackResponse = await simpleRAG.generateResponse(message || "Hello");
    
    return NextResponse.json({
      response: fallbackResponse.response,
      sources: fallbackResponse.sources,
      confidence: fallbackResponse.confidence,
      usingSimpleRAG: true,
      fallback: true,
    });
  }
}