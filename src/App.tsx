/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  BookOpen, 
  ShieldCheck, 
  FileText, 
  Send, 
  Zap, 
  Menu, 
  X,
  ChevronRight,
  Info,
  AlertTriangle,
  Settings,
  History,
  LayoutDashboard,
  Search,
  HardHat,
  ClipboardCheck,
  Activity,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { cn } from './lib/utils';

// Initialize AI
const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_INSTRUCTION = `
Bạn là trợ lý AI chuyên nghiệp dành cho Công ty Điện lực Quảng Ngãi (PC Quảng Ngãi). 
Nhiệm vụ của bạn là hỗ trợ cán bộ kỹ thuật và nhân viên vận hành trong các công việc:
1. Giải đáp các quy trình kỹ thuật, quy định an toàn điện của EVN và PC Quảng Ngãi.
2. Hỗ trợ phân tích sự cố lưới điện và đề xuất giải pháp khắc phục.
3. Hướng dẫn vận hành các thiết bị điện (máy biến áp, Recloser, LBS, v.v.).
4. Hỗ trợ soạn thảo báo cáo kỹ thuật, biên bản sự cố.
5. Tra cứu các tiêu chuẩn kỹ thuật hiện hành.

Phong cách trả lời: Chuyên nghiệp, chính xác, ngắn gọn và tuân thủ nghiêm ngặt các quy định an toàn ngành điện Việt Nam.
Ngôn ngữ: Tiếng Việt.
`;

type Message = {
  role: 'user' | 'model';
  content: string;
};

type ViewMode = 'dashboard' | 'chat';

interface FeatureCardProps {
  icon: any;
  title: string;
  description: string;
  color: string;
  onClick: () => void;
}

const FeatureCard = ({ icon: Icon, title, description, color, onClick }: FeatureCardProps) => (
  <motion.button
    whileHover={{ y: -5, shadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="bg-white p-6 rounded-3xl border border-slate-200 text-left flex flex-col gap-4 transition-all shadow-sm hover:border-blue-200"
  >
    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white", color)}>
      <Icon size={24} />
    </div>
    <div>
      <h3 className="font-bold text-slate-900 text-lg mb-1">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>
    <div className="mt-auto pt-4 flex items-center text-blue-600 font-semibold text-sm">
      Bắt đầu ngay <ChevronRight size={16} className="ml-1" />
    </div>
  </motion.button>
);

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: 'Xin chào! Tôi là trợ lý AI của PC Quảng Ngãi. Tôi có thể giúp gì cho bạn trong công tác quản lý kỹ thuật và vận hành hôm nay?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, viewMode]);

  const handleSend = async (textOverride?: string) => {
    const userMessage = textOverride || input.trim();
    if (!userMessage || isLoading) return;

    if (viewMode === 'dashboard') setViewMode('chat');
    
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
        history: messages.map(m => ({
          role: m.role,
          parts: [{ text: m.content }]
        }))
      });

      const response = await chat.sendMessage({ message: userMessage });
      const text = response.text;
      
      setMessages(prev => [...prev, { role: 'model', content: text || "Xin lỗi, tôi gặp lỗi khi xử lý yêu cầu." }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Đã có lỗi xảy ra. Vui lòng thử lại sau." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startFeature = (prompt: string) => {
    setViewMode('chat');
    handleSend(prompt);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-[#00529C] text-white flex flex-col relative z-20 shadow-xl"
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#00529C] shadow-lg">
              <Zap size={24} fill="currentColor" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">PC Quảng Ngãi</h1>
              <p className="text-[10px] text-blue-100 font-bold uppercase tracking-widest opacity-70">Kỹ thuật - Vận hành</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button 
              onClick={() => setViewMode('dashboard')}
              className={cn(
                "flex items-center gap-3 w-full p-3 rounded-xl transition-all",
                viewMode === 'dashboard' ? "bg-white/20 text-white font-bold" : "text-blue-100 hover:bg-white/10"
              )}
            >
              <LayoutDashboard size={20} />
              <span>Bảng điều khiển</span>
            </button>
            <button 
              onClick={() => setViewMode('chat')}
              className={cn(
                "flex items-center gap-3 w-full p-3 rounded-xl transition-all",
                viewMode === 'chat' ? "bg-white/20 text-white font-bold" : "text-blue-100 hover:bg-white/10"
              )}
            >
              <MessageSquare size={20} />
              <span>Trợ lý AI</span>
            </button>
            <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-blue-200 uppercase tracking-widest opacity-50">Công cụ nhanh</div>
            <button onClick={() => startFeature("Tra cứu quy trình vận hành thiết bị")} className="flex items-center gap-3 w-full p-3 rounded-xl text-blue-100 hover:bg-white/10 transition-all">
              <Search size={18} />
              <span className="text-sm">Tra cứu quy trình</span>
            </button>
            <button onClick={() => startFeature("Quy định an toàn điện mới nhất")} className="flex items-center gap-3 w-full p-3 rounded-xl text-blue-100 hover:bg-white/10 transition-all">
              <ShieldCheck size={18} />
              <span className="text-sm">An toàn điện</span>
            </button>
            <button onClick={() => startFeature("Hướng dẫn soạn báo cáo sự cố")} className="flex items-center gap-3 w-full p-3 rounded-xl text-blue-100 hover:bg-white/10 transition-all">
              <FileText size={18} />
              <span className="text-sm">Soạn báo cáo</span>
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6">
          <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Hệ thống Online</span>
            </div>
            <p className="text-[11px] text-blue-100 opacity-70">Phiên bản AI v2.5 - Chuyên biệt cho PC Quảng Ngãi</p>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              {viewMode === 'chat' && (
                <button 
                  onClick={() => setViewMode('dashboard')}
                  className="p-1.5 hover:bg-slate-100 rounded-md text-slate-500 mr-1"
                >
                  <ArrowLeft size={18} />
                </button>
              )}
              <h2 className="font-bold text-slate-800">
                {viewMode === 'dashboard' ? 'Bảng điều khiển Kỹ thuật' : 'Trợ lý AI PC Quảng Ngãi'}
              </h2>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <Activity size={14} className="text-blue-600" />
              <span>Sơn Tịnh - Quảng Ngãi</span>
            </div>
            <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {viewMode === 'dashboard' ? (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-8 max-w-6xl mx-auto"
              >
                <div className="mb-10">
                  <h2 className="text-3xl font-black text-slate-900 mb-2">Chào mừng trở lại!</h2>
                  <p className="text-slate-500 font-medium">Hôm nay tôi có thể hỗ trợ gì cho công tác quản lý kỹ thuật của bạn?</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FeatureCard 
                    icon={BookOpen}
                    title="Quy trình Kỹ thuật"
                    description="Tra cứu nhanh các quy trình vận hành, bảo dưỡng thiết bị điện, trạm biến áp."
                    color="bg-blue-600"
                    onClick={() => startFeature("Tôi muốn tra cứu quy trình kỹ thuật vận hành thiết bị.")}
                  />
                  <FeatureCard 
                    icon={HardHat}
                    title="An toàn lao động"
                    description="Giải đáp các quy định về an toàn điện, bảo hộ lao động và phiếu công tác."
                    color="bg-orange-500"
                    onClick={() => startFeature("Hãy cho tôi biết các quy định an toàn điện mới nhất.")}
                  />
                  <FeatureCard 
                    icon={ClipboardCheck}
                    title="Báo cáo & Biên bản"
                    description="Hỗ trợ soạn thảo báo cáo sự cố, biên bản kỹ thuật và các mẫu văn bản ngành điện."
                    color="bg-emerald-600"
                    onClick={() => startFeature("Tôi cần soạn thảo một báo cáo sự cố kỹ thuật.")}
                  />
                  <FeatureCard 
                    icon={Activity}
                    title="Phân tích sự cố"
                    description="Hỗ trợ phân tích nguyên nhân sự cố lưới điện và đề xuất giải pháp xử lý."
                    color="bg-purple-600"
                    onClick={() => startFeature("Hãy giúp tôi phân tích nguyên nhân một sự cố lưới điện.")}
                  />
                  <FeatureCard 
                    icon={Search}
                    title="Tiêu chuẩn EVN"
                    description="Tra cứu các tiêu chuẩn kỹ thuật, định mức vật tư và quy định của tập đoàn."
                    color="bg-slate-800"
                    onClick={() => startFeature("Tra cứu tiêu chuẩn kỹ thuật của EVN.")}
                  />
                  <FeatureCard 
                    icon={Info}
                    title="Hỗ trợ vận hành"
                    description="Hướng dẫn thao tác các thiết bị Recloser, LBS, máy cắt và thiết bị đo lường."
                    color="bg-red-600"
                    onClick={() => startFeature("Hướng dẫn thao tác vận hành thiết bị trên lưới.")}
                  />
                </div>

                <div className="mt-12 p-8 bg-blue-600 rounded-[2rem] text-white relative overflow-hidden shadow-2xl shadow-blue-200">
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-2">Bạn có câu hỏi cụ thể?</h3>
                    <p className="text-blue-100 mb-6 max-w-lg">Hãy trò chuyện trực tiếp với trợ lý AI để được giải đáp mọi thắc mắc về kỹ thuật và vận hành lưới điện.</p>
                    <button 
                      onClick={() => setViewMode('chat')}
                      className="px-8 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg"
                    >
                      Mở khung Chat ngay
                    </button>
                  </div>
                  <Zap size={200} className="absolute -right-10 -bottom-10 text-white/10 rotate-12" fill="currentColor" />
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col p-6 max-w-4xl mx-auto"
              >
                <div className="flex-1 space-y-6 mb-6 overflow-y-auto pr-2">
                  {messages.map((m, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "flex gap-4",
                        m.role === 'user' ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      <div className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                        m.role === 'user' ? "bg-[#00529C] text-white" : "bg-white border border-slate-200 text-[#00529C]"
                      )}>
                        {m.role === 'user' ? <MessageSquare size={18} /> : <Zap size={18} fill="currentColor" />}
                      </div>
                      <div className={cn(
                        "max-w-[85%] p-5 rounded-2xl shadow-sm",
                        m.role === 'user' ? "bg-[#00529C] text-white rounded-tr-none" : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                      )}>
                        <div className="prose prose-slate prose-sm max-w-none prose-headings:text-inherit prose-p:leading-relaxed">
                          <Markdown>{m.content}</Markdown>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-4">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#00529C] flex items-center justify-center shadow-sm">
                        <Zap size={18} fill="currentColor" className="animate-pulse" />
                      </div>
                      <div className="bg-white border border-slate-200 p-5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="sticky bottom-0 bg-slate-50 pt-2 pb-4">
                  <div className="relative group">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      placeholder="Nhập câu hỏi kỹ thuật của bạn..."
                      className="w-full bg-white border border-slate-200 rounded-2xl p-5 pr-16 shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-[#00529C] transition-all resize-none min-h-[64px] max-h-[200px] font-medium"
                      rows={1}
                    />
                    <button 
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isLoading}
                      className="absolute right-3 bottom-3 p-3 bg-[#00529C] text-white rounded-xl hover:bg-blue-800 disabled:opacity-50 disabled:hover:bg-[#00529C] transition-all shadow-lg shadow-blue-200"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-3">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">PC Quảng Ngãi AI Assistant</span>
                    <div className="h-1 w-1 bg-slate-300 rounded-full" />
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">An toàn - Hiệu quả</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
