"use client";
import React, { useEffect, useState } from "react";
import {
  FileText,
  Sparkles,
  TrendingUp,
  Loader2,
  AlertCircle,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function AnalyzePage() {
  const [text, setText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const router=useRouter()
  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError("Please enter some text to analyze");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ article_text: text }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError("Failed to analyze text. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  async function handleLogout(){
    try {
      const res = await fetch("/api/auth/logout", {
        method: 'POST',
        headers: {
          "Content-Type": "application/json"
        },
        credentials: 'include'
      });
      
      if (res.status === 200) {
        router.push('/Login');
      } else {
        console.error('Logout failed with status:', res.status);
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

    useEffect(() => {
    async function verifyToken() {
      const res = await fetch("/api/auth/verifyToken", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      const data = await res.json();
      if (data.message !== "sucess") {
        router.push("/Login");
      }
    }
    verifyToken();
  }, [router]);
  const getToneColor = (tone) => {
    switch (tone?.toLowerCase()) {
      case "positive":
        return "text-emerald-500";
      case "negative":
        return "text-red-500";
      case "neutral":
        return "text-cyan-500";
      default:
        return "text-gray-500";
    }
  };

  const getToneBg = (tone) => {
    switch (tone?.toLowerCase()) {
      case "positive":
        return "bg-emerald-50 border-emerald-200";
      case "negative":
        return "bg-red-50 border-red-200";
      case "neutral":
        return "bg-cyan-50 border-cyan-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-200/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
        <div
          className="absolute top-1/3 right-1/4 w-64 h-64 bg-teal-200/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
      </div>

      {/* Header */}
      <header className="relative z-10 bg-white/80 backdrop-blur-xl border-b border-emerald-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg transform hover:rotate-12 transition-transform duration-300">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">ArticleAI</h1>
              <p className="text-xs text-gray-500">AI-Powered Media Analysis</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg hover:-translate-y-0.5 transition-all font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center border border-emerald-200">
                  <FileText className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Text Input
                  </h2>
                  <p className="text-sm text-gray-500">
                    Enter the content you want to analyze
                  </p>
                </div>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your article, press release, or any text content here..."
                className="w-full h-64 bg-gray-50 border-2 border-gray-200 rounded-xl p-4 text-sm resize-none focus:outline-none focus:border-emerald-500 focus:bg-white transition-all placeholder-gray-400 text-gray-800"
                disabled={isAnalyzing}
              />

              <div className="flex items-center justify-between mt-4">
                <p className="text-xs text-gray-500">
                  {text.length} characters
                </p>
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !text.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Analyze Text
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-5 border border-emerald-100 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-800">
                    Classification
                  </h3>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Zero-shot category detection using Hugging Face
                </p>
              </div>
              <div className="bg-white rounded-xl p-5 border border-cyan-100 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-cyan-600" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-800">Synthesis</h3>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  AI-powered summary and tone analysis via Gemini
                </p>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-8 border border-emerald-100 shadow-xl min-h-[400px] flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-xl flex items-center justify-center border border-teal-200">
                  <TrendingUp className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Analysis Results
                  </h2>
                  <p className="text-sm text-gray-500">
                    AI-generated insights and classification
                  </p>
                </div>
              </div>

              {/* Error State */}
              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg mb-4">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-red-700">Error</p>
                    <p className="text-sm text-red-600 mt-1">{error}</p>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {isAnalyzing && (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin"></div>
                    <Sparkles className="w-8 h-8 text-emerald-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <p className="mt-6 text-gray-600 text-sm font-medium">
                    Processing your content...
                  </p>
                  <div className="flex gap-2 mt-3">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <div
                      className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Results Display */}
              {result && !isAnalyzing && (
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-2 mb-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-sm text-emerald-700 font-semibold">
                      Analysis Complete
                    </span>
                  </div>

                  {/* Category */}
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 border border-emerald-200">
                    <p className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                      Category
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-bold text-emerald-600">
                        {result.categorie}
                      </span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500 rounded-full"
                            style={{ width: `${result.score * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-lg font-bold text-gray-700">
                          {(result.score * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tone */}
                  <div
                    className={`rounded-xl p-5 border-2 ${getToneBg(
                      result.tone
                    )}`}
                  >
                    <p className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                      Detected Tone
                    </p>
                    <span
                      className={`text-2xl font-bold capitalize ${getToneColor(
                        result.tone
                      )}`}
                    >
                      {result.tone}
                    </span>
                  </div>

                  {/* Summary */}
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 flex-1">
                    <p className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                      AI Summary
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {result.resume}
                    </p>
                  </div>

                  {/* Timestamp */}
                  <p className="text-xs text-gray-500 text-center pt-2">
                    Analyzed on {new Date(result.timestamp).toLocaleString()}
                  </p>
                </div>
              )}

              {/* Empty State */}
              {!result && !isAnalyzing && !error && (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl flex items-center justify-center mb-4 border-2 border-emerald-200">
                    <FileText className="w-12 h-12 text-emerald-400" />
                  </div>
                  <p className="text-gray-700 font-semibold text-base mb-2">
                    No analysis yet
                  </p>
                  <p className="text-gray-500 text-sm max-w-xs">
                    Enter your text and click "Analyze Text" to get AI-powered
                    insights
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
