'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LuMessageCircle, LuX, LuSend } from 'react-icons/lu';
import { WP_URL } from '@/lib/wordpress';
import styles from './LiveChat.module.css';

type Message = {
  id: string;
  sender: 'bot' | 'user';
  text: string;
};

export default function LiveChat() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [step, setStep] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  // Move dashboard check down


  const scrollToBottom = () => {

    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addBotMessage = (text: string, delay = 600) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'bot', text }]);
      setIsTyping(false);
    }, delay);
  };

  const startConversation = () => {
    setMessages([]);
    setStep(0);
    setFormData({ name: '', email: '', phone: '', message: '' });
    addBotMessage('Hi there! 👋 Welcome to VM Softsys.');
    setTimeout(() => {
      addBotMessage('How can our team help you today?');
    }, 1200);
  };

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      startConversation();
    }
  }, [isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: userText }]);
    setInputValue('');

    // Handle flow
    let nextStep = step + 1;
    let nextFormData = { ...formData };

    if (step === 0) {
      if (userText.trim().length < 2) {
        addBotMessage("Could you please provide a little more detail?");
        return;
      }
      nextFormData.message = userText;
      addBotMessage("I can certainly help you with that! May I have your name, please?");
    } else if (step === 1) {
      if (userText.trim().length < 2) {
        addBotMessage("Please enter a valid name.");
        return;
      }
      nextFormData.name = userText;
      addBotMessage(`Nice to meet you, ${userText}! Could you provide your email address so our experts can reach out?`);
    } else if (step === 2) {
      // Basic email regex
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userText.trim())) {
        addBotMessage("That doesn't look like a valid email address. Could you please check and try again?");
        return;
      }
      nextFormData.email = userText;
      addBotMessage("Great! And finally, what's your phone number?");
    } else if (step === 3) {
      if (userText.trim().length < 5) {
        addBotMessage("Please enter a valid phone number (at least 5 digits).");
        return;
      }
      nextFormData.phone = userText;
      addBotMessage("Thanks! Sending your information to our team now...");
      
      try {
        const response = await fetch(`${WP_URL}/vmsoftsys/v1/contact/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
             name: nextFormData.name,
             email: nextFormData.email,
             phone: nextFormData.phone,
             subject: 'Live Chatbot Lead',
             message: nextFormData.message
          }),
        });

        if (response.ok) {
          addBotMessage("All set! We have received your request and will contact you shortly.");
          nextStep = 4; // Advance to Done only on success
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error("LiveChat submission failed:", response.status, errorData);
          addBotMessage(`Oops! Submission failed: ${errorData.message || response.statusText}. Please verify your details.`);
          nextStep = 3; // Keep at current step to allow retry
        }
      } catch (error) {
        console.error("LiveChat network error:", error);
        addBotMessage("There was a network error connecting to our server. Please try entering your phone number again.");
        nextStep = 3; // Keep at current step to allow retry
      }
    } else {
      // Done state
      addBotMessage("Your query is already submitted. Someone will be in touch soon!");
      nextStep = 4;
    }

    setFormData(nextFormData);
    setStep(nextStep);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  // No early returns allowed before hooks
  const isDashboard = pathname?.startsWith('/dashboard');

  if (isDashboard) return null;

  return (
    <>
      {/* Chat Button */}
      <motion.button
        className={styles.chatButton}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 200 }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <LuX size={28} />
            </motion.div>
          ) : (
            <motion.div
              key="message"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
            >
              <LuMessageCircle size={28} />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Notification Dot */}
        {!isOpen && (
          <motion.span
            className={styles.notificationDot}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.5 }}
          />
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.chatWindow}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Header */}
            <div className={styles.chatHeader}>
              <div className={styles.headerContent}>
                <div className={styles.statusDot} />
                <div>
                  <h3>Virtual Assistant</h3>
                  <p>Online & Ready to Help</p>
                </div>
              </div>
            </div>

            {/* Messages Body */}
            <div className={styles.chatBody}>
              {messages.map((msg) => (
                <div key={msg.id} className={`${styles.messageBubble} ${msg.sender === 'bot' ? styles.botMessage : styles.userMessage}`}>
                  {msg.text}
                </div>
              ))}
              
              {isTyping && (
                <div className={`${styles.messageBubble} ${styles.botMessage} ${styles.typingIndicator}`}>
                  <span></span><span></span><span></span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className={styles.chatInputContainer}>
               {step < 4 ? (
                 <form onSubmit={handleSend} className={styles.inputForm}>
                   <input 
                     type="text"
                     value={inputValue}
                     onChange={(e) => setInputValue(e.target.value)}
                     onKeyPress={handleKeyPress}
                     placeholder="Type your message..."
                     className={styles.chatInput}
                     autoFocus
                   />
                   <button type="submit" disabled={!inputValue.trim()} className={styles.sendButton}>
                     <LuSend size={18} />
                   </button>
                 </form>
               ) : (
                 <div className={styles.completedMessage}>
                    Thank you! We'll reply soon.
                 </div>
               )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
