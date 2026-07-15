import React, { useState, useEffect, useRef } from 'react';
import { Page } from '../types';
import { 
  Phone, 
  PhoneOff, 
  User, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Check, 
  ArrowLeft, 
  ShieldCheck, 
  RefreshCw, 
  CreditCard, 
  HelpCircle, 
  Award, 
  Clock, 
  Play, 
  TrendingUp, 
  Star 
} from 'lucide-react';

interface CallSimulatorViewProps {
  studentName: string;
  specialty: string;
  onPageChange: (page: Page) => void;
}

interface Scenario {
  id: string;
  title: string;
  customerName: string;
  callerId: string;
  avatarColor: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  description: string;
  primaryGoal: string;
  crmData: {
    accountNum: string;
    subscription: string;
    status: string;
    pin: string;
    verified: boolean;
    balance: string;
    overcharged: boolean;
    recentCharge: string;
    routerSignal: 'OFFLINE' | 'ONLINE' | 'REBOOTING';
    contractMonths: number;
    notes: string;
  };
  dialogueTree: {
    [key: string]: {
      text: string;
      sentiment: 'angry' | 'neutral' | 'happy';
      complianceId?: string;
      options: {
        text: string;
        scoreBonus: number;
        sentimentImpact: number; // Positive = calms customer, Negative = angers customer
        nextNode: string;
        crmActions?: string[]; // e.g. ["verify_pin", "refund_charge", "reset_signal"]
      }[];
    };
  };
}

const SCENARIOS: Scenario[] = [
  {
    id: 'billing-dispute',
    title: 'Billing Dispute - Plan Overcharge',
    customerName: 'Linda Thompson',
    callerId: '+1 (555) 349-2041',
    avatarColor: 'bg-rose-500',
    difficulty: 'Medium',
    category: 'Billing & Account Services',
    description: 'Linda is highly frustrated. She noticed an unexpected $45 overcharge on her monthly cable/internet package. You must verify her security PIN, check the billing history, apply a direct refund, and de-escalate her frustration with high empathy.',
    primaryGoal: 'De-escalate frustration, verify security details, and process a $45 credit refund.',
    crmData: {
      accountNum: 'ACT-9820-LT',
      subscription: 'Triple Play Premium Bundle',
      status: 'Active',
      pin: '4821',
      verified: false,
      balance: '$189.99 (Pending $45 Overcharge)',
      overcharged: true,
      recentCharge: '$189.99 (Billed on July 10, 2026)',
      routerSignal: 'ONLINE',
      contractMonths: 18,
      notes: 'Customer called 3 months ago requesting standard package rate adjustment. Agent promised rate lock.'
    },
    dialogueTree: {
      start: {
        text: "Finally, a human! I have been on hold for twenty minutes, and I am furious! Why is my bill $45 higher this month? This is completely unacceptable!",
        sentiment: 'angry',
        options: [
          {
            text: "Hello! Thank you for calling InTalk Cable Services. My name is [Agent]. I am terribly sorry to hear you've been waiting, and I completely understand your frustration. I am here to help you get this resolved right away. May I start with your name, please?",
            scoreBonus: 20,
            sentimentImpact: 15,
            nextNode: 'greeting_empathy'
          },
          {
            text: "Calm down, ma'am. There's no need to yell. I need your account number or name before I can even look at your billing information.",
            scoreBonus: 5,
            sentimentImpact: -25,
            nextNode: 'defensive_start'
          },
          {
            text: "I can look into that bill for you. Let's find your account. What is your account number and security PIN?",
            scoreBonus: 10,
            sentimentImpact: -5,
            nextNode: 'direct_verify_billing'
          }
        ]
      },
      greeting_empathy: {
        text: "At least you sound polite. My name is Linda Thompson. I just want to know why I am being charged $189.99 instead of my regular $144.99! I was promised a price guarantee!",
        sentiment: 'angry',
        complianceId: 'greeting',
        options: [
          {
            text: "Thank you, Ms. Thompson. I see exactly what you mean. To keep your private account details secure, could you please verify your 4-digit security PIN for me?",
            scoreBonus: 20,
            sentimentImpact: 5,
            nextNode: 'pin_request'
          },
          {
            text: "Ah, I see a mistake here. Let me just refund that for you right now.",
            scoreBonus: -10,
            sentimentImpact: 0,
            nextNode: 'security_fail'
          }
        ]
      },
      defensive_start: {
        text: "Don't tell me to calm down! I have every right to be angry! You guys are stealing my money! If you can't help me, get me a supervisor immediately!",
        sentiment: 'angry',
        options: [
          {
            text: "I sincerely apologize, Ms. Thompson. I spoke poorly, and I take full responsibility. I want to make this right. Please, let me help you. Can we start fresh? What is your name so I can pull up your account?",
            scoreBonus: 15,
            sentimentImpact: 20,
            nextNode: 'greeting_empathy'
          },
          {
            text: "Fine. Your account number please?",
            scoreBonus: 0,
            sentimentImpact: -15,
            nextNode: 'direct_verify_billing'
          }
        ]
      },
      direct_verify_billing: {
        text: "My name is Linda Thompson, and my account number is ACT-9820-LT. Look up my file! And why do you need my PIN? I'm the one who was overcharged here!",
        sentiment: 'angry',
        options: [
          {
            text: "Thank you for the account number, Ms. Thompson. I completely understand. For your own data privacy and protection, our system strictly requires security verification before we adjust any balances or refunds. Could you please confirm your 4-digit PIN?",
            scoreBonus: 20,
            sentimentImpact: 10,
            nextNode: 'pin_request'
          },
          {
            text: "I can skip the PIN since we made a mistake. Let me look at the bill.",
            scoreBonus: -15,
            sentimentImpact: 0,
            nextNode: 'security_fail'
          }
        ]
      },
      pin_request: {
        text: "Fine. My security PIN is 4821. Now please look at that charge and explain what is going on!",
        sentiment: 'neutral',
        options: [
          {
            text: "Excellent. Let me verify that PIN... Yes, that matches perfectly, thank you for completing our security check. Now, looking at your bill, I see that a promotional discount of $45 expired on your account last week. However, I see you were promised a price lock. That expired prematurely due to a system glitch. I am going to correct this and credit $45 back to your account.",
            scoreBonus: 25,
            sentimentImpact: 15,
            crmActions: ['verify_pin'],
            nextNode: 'explain_and_solve'
          }
        ]
      },
      security_fail: {
        text: "Wait, you are going to modify my billing account without verifying my identity? That is a massive security risk! How do I know my personal data is safe with you guys? This is ridiculous, transfer me to your manager!",
        sentiment: 'angry',
        options: [
          {
            text: "You are absolutely right, Ms. Thompson, and I appreciate you pointing that out. I was trying to rush to help you, but security is our number one priority. Let's do this correctly. Could you please verify your 4-digit security PIN so we are fully secure?",
            scoreBonus: 20,
            sentimentImpact: 15,
            nextNode: 'pin_request'
          }
        ]
      },
      explain_and_solve: {
        text: "Thank goodness. Yes, the previous agent told me that the $144.99 rate would be locked in for 18 months! I still have 15 months left on my contract. I shouldn't have to call in to fix this.",
        sentiment: 'neutral',
        complianceId: 'verification',
        options: [
          {
            text: "You are 100% correct, Ms. Thompson. You shouldn't have to spend your valuable time correcting our billing mistake. I am actively opening your account billing portal on my console, and I am issuing a direct credit refund of $45.00 to your pending balance right now. (Please click 'Apply $45 Refund' on your CRM console to complete this). Wait, let me also reinstate your 18-month price guarantee lock so this glitch never happens again.",
            scoreBonus: 25,
            sentimentImpact: 20,
            nextNode: 'processing_refund'
          }
        ]
      },
      processing_refund: {
        text: "Perfect, thank you. Is the $45 refund processed? And are you sure my monthly rate is locked back at $144.99 for the remainder of my contract?",
        sentiment: 'neutral',
        options: [
          {
            text: "Yes, indeed! I have processed the $45.00 refund (applied to your CRM balance), and I have updated our database to hard-lock your Triple Play Bundle rate at $144.99 for the next 15 months. Is there any other concern, or perhaps another service I can check for you today, Ms. Thompson?",
            scoreBonus: 20,
            sentimentImpact: 25,
            nextNode: 'closing_prompt'
          }
        ]
      },
      closing_prompt: {
        text: "No, that actually covers everything. Thank you for resolving this so quickly and for listening to my frustration. You've been very helpful.",
        sentiment: 'happy',
        complianceId: 'solution',
        options: [
          {
            text: "It was an absolute pleasure assisting you today, Ms. Thompson. Again, I apologize for the initial hold time and the billing inconvenience. Thank you for choosing InTalk Cable Services, and I hope you have a truly wonderful rest of your day!",
            scoreBonus: 15,
            sentimentImpact: 10,
            nextNode: 'call_complete'
          }
        ]
      },
      call_complete: {
        text: "[Call disconnected. Customer hung up happily.]",
        sentiment: 'happy',
        complianceId: 'closing',
        options: []
      }
    }
  },
  {
    id: 'technical-outage',
    title: 'Tech Support - Disconnected Internet',
    customerName: 'Marcus Brody',
    callerId: '+1 (555) 891-3092',
    avatarColor: 'bg-indigo-500',
    difficulty: 'Easy',
    category: 'Technical Support (Tier 1)',
    description: 'Marcus, an independent designer working from home, is highly anxious. His internet router is blinking red, and he has a critical project deadline in one hour. You must verify his security PIN, walk him through router rebooting steps, reset his signal on your CRM, and confirm his line status.',
    primaryGoal: 'Troubleshoot blinking red light, reset line signal in CRM, and restore internet connection.',
    crmData: {
      accountNum: 'ACT-4411-MB',
      subscription: 'GigaFiber Ultra 1Gbps',
      status: 'Active',
      pin: '1299',
      verified: false,
      balance: '$69.99 (Current)',
      overcharged: false,
      recentCharge: '$69.99 (Billed July 1, 2026)',
      routerSignal: 'OFFLINE',
      contractMonths: 6,
      notes: 'Customer fiber node underwent heavy local rain storms last night. Hardware ping is offline.'
    },
    dialogueTree: {
      start: {
        text: "Please tell me you can help me! My fiber router is blinking a fast red light, and my internet is completely dead. I am a freelance designer, and I have a huge submission due in exactly forty-five minutes! I am panicking here!",
        sentiment: 'angry',
        options: [
          {
            text: "Hello, Marcus! Thank you for contacting InTalk Fiber Support. My name is [Agent]. Please take a deep breath; I understand how incredibly critical this deadline is for you, and I promise I will do everything in my power to get you back online immediately. Can you please confirm your full name to start?",
            scoreBonus: 20,
            sentimentImpact: 15,
            nextNode: 'greeting_empathy'
          },
          {
            text: "Internet issues are common. Let's just reset the router first. Unplug the power cable from the back of your black router right now.",
            scoreBonus: 5,
            sentimentImpact: -15,
            nextNode: 'hurry_no_auth'
          }
        ]
      },
      greeting_empathy: {
        text: "Yes, yes, my name is Marcus Brody! Please, what can we do? Why is the light blinking red?",
        sentiment: 'angry',
        complianceId: 'greeting',
        options: [
          {
            text: "Thank you, Mr. Brody. To protect your secure account and allow me to ping your active router from my console, could you please verify your 4-digit security PIN?",
            scoreBonus: 20,
            sentimentImpact: 5,
            nextNode: 'pin_request'
          }
        ]
      },
      hurry_no_auth: {
        text: "Wait! I unplugged it, but nothing happened. And shouldn't you be checking my account line signal first? I need to know if there's a neighborhood outage!",
        sentiment: 'angry',
        options: [
          {
            text: "You are absolutely correct, Mr. Brody. My apologies for rushing. Let's look up your account details properly. Could you verify your name and 4-digit security PIN so I can securely access our diagnostics panel?",
            scoreBonus: 20,
            sentimentImpact: 15,
            nextNode: 'pin_request'
          }
        ]
      },
      pin_request: {
        text: "My PIN is 1299. Please check the line! Is there an outage in my zip code?",
        sentiment: 'neutral',
        options: [
          {
            text: "Perfect, PIN 1299 is successfully verified. Thank you, Marcus. I am checking our regional map, and there are no active network outages in your neighborhood. This means the connection issue is local to your router. Let's fix this step-by-step. First, please unplug the thin black power cord from the back of your router. Leave it unplugged for 10 seconds.",
            scoreBonus: 25,
            sentimentImpact: 10,
            crmActions: ['verify_pin'],
            nextNode: 'unplug_step'
          }
        ]
      },
      unplug_step: {
        text: "Okay, I have unplugged the power cable. The lights are all gone. Should I plug it back in now?",
        sentiment: 'neutral',
        complianceId: 'verification',
        options: [
          {
            text: "Not yet, Marcus. While it's unplugged, I am going to send a hard-reset signal to your fiber line from our BPO diagnostic console. (Please click the 'Reset Router Signal' button in your CRM console now). This clears any locked packets on our end.",
            scoreBonus: 25,
            sentimentImpact: 15,
            nextNode: 'signal_reboot'
          }
        ]
      },
      signal_reboot: {
        text: "Alright, I've waited. What do I do next? The deadline is ticking closer!",
        sentiment: 'neutral',
        options: [
          {
            text: "Perfect. Now, please plug the power cable firmly back into your router. It will take about 30 seconds to boot up. Watch the front panel lights for me. First, they will blink yellow, then hopefully change to solid green.",
            scoreBonus: 20,
            sentimentImpact: 10,
            nextNode: 'booting_wait'
          }
        ]
      },
      booting_wait: {
        text: "Oh my gosh! The yellow light just turned into a solid green! And my computer's WiFi icon is reconnected! I am back online! You are an absolute lifesaver!",
        sentiment: 'happy',
        options: [
          {
            text: "That is fantastic news, Marcus! I am so incredibly relieved we got you back online with time to spare for your deadline. I am looking at my diagnostics tab, and your fiber channel signal ping is now showing perfect 100% health.",
            scoreBonus: 20,
            sentimentImpact: 20,
            nextNode: 'closing_prompt'
          }
        ]
      },
      closing_prompt: {
        text: "This is amazing. I can submit my project now. Thank you so much for your fast, professional, and empathetic help!",
        sentiment: 'happy',
        complianceId: 'solution',
        options: [
          {
            text: "You are very welcome, Marcus. Good luck with your freelance project submission! Remember, we are open 24/7 if you ever need anything else. Thank you for choosing InTalk Fiber Support, and have a wonderfully successful day!",
            scoreBonus: 15,
            sentimentImpact: 10,
            nextNode: 'call_complete'
          }
        ]
      },
      call_complete: {
        text: "[Call disconnected. Customer hung up happily.]",
        sentiment: 'happy',
        complianceId: 'closing',
        options: []
      }
    }
  },
  {
    id: 'customer-retention',
    title: 'Customer Retention - Upgrade & Winback',
    customerName: 'Evelyn Chen',
    callerId: '+1 (555) 723-9081',
    avatarColor: 'bg-emerald-500',
    difficulty: 'Hard',
    category: 'Sales & Retention',
    description: 'Evelyn is calling to cancel her service. She says the competitor is offering a package for $30 less per month. You must verify her secure data, acknowledge her budget concerns, explain the value of our high reliability, offer a contract-bound discount or retention plan, and save her account from churn.',
    primaryGoal: 'Retain the customer, negotiate plan value, and apply a premium loyalty bundle discount.',
    crmData: {
      accountNum: 'ACT-1090-EC',
      subscription: 'Standard Duo Starter Pack',
      status: 'Active',
      pin: '3381',
      verified: false,
      balance: '$110.00 (Current)',
      overcharged: false,
      recentCharge: '$110.00 (Billed July 3, 2026)',
      routerSignal: 'ONLINE',
      contractMonths: 24,
      notes: 'Customer has been with us for 2 years. Contract expired last week, causing rates to jump from $85 to $110.'
    },
    dialogueTree: {
      start: {
        text: "Yes, hello. I want to cancel my account today. I just received a flyer from your competitor offering the exact same internet and TV channels for only $80 a month, and I am currently paying $110. I've been a loyal customer for two years, and I feel like you are overcharging me.",
        sentiment: 'neutral',
        options: [
          {
            text: "Hello, Ms. Chen! Thank you for calling InTalk Loyalty and Account Services. My name is [Agent]. First, I want to thank you sincerely for your two years of wonderful loyalty with us. I would be very sad to see you go, and I completely understand your budget concerns. I want to make sure you get the best deal possible. Can I get your account number or name to review your package?",
            scoreBonus: 20,
            sentimentImpact: 15,
            nextNode: 'greeting_empathy'
          },
          {
            text: "If you want to cancel, I can process that. Let me look up your file. What is your account number and security PIN?",
            scoreBonus: 5,
            sentimentImpact: -20,
            nextNode: 'cold_cancel'
          }
        ]
      },
      greeting_empathy: {
        text: "My name is Evelyn Chen, and my account number is ACT-1090-EC. I really don't want the hassle of switching providers, but $30 a month is a significant savings.",
        sentiment: 'neutral',
        complianceId: 'greeting',
        options: [
          {
            text: "I completely agree, Ms. Chen; saving $360 a year is substantial. Let's see what loyalty promotions we can find for you today. To access our specialized retention discount portal securely, could you please verify your 4-digit security PIN?",
            scoreBonus: 20,
            sentimentImpact: 10,
            nextNode: 'pin_request'
          }
        ]
      },
      cold_cancel: {
        text: "Well, that's not very polite. You don't even care that I am cancelling? I guess my two years of loyalty mean nothing to your company. Just cancel my service immediately!",
        sentiment: 'angry',
        options: [
          {
            text: "Oh, please forgive me, Ms. Chen! I absolutely did not mean to sound dismissive. Your loyalty is incredibly important to us, and I am highly motivated to retain you as a customer. May I apologize and start fresh? Let's check our system promotions. What is your 4-digit security PIN so we can unlock our retention portal?",
            scoreBonus: 20,
            sentimentImpact: 25,
            nextNode: 'pin_request'
          }
        ]
      },
      pin_request: {
        text: "My security PIN is 3381. Now, what kind of offer can you make? The competitor's rate of $80 is locked in for 12 months.",
        sentiment: 'neutral',
        options: [
          {
            text: "Thank you, Ms. Chen. PIN 3381 is verified. Looking at your account, your initial 24-month promotional contract expired last week, which is why your bill increased from $85 to $110. Here is what I can do: I have access to our 'Loyalty Win-Back Promo' where I can upgrade you to our Giga-Reliability Duo Bundle at a special rate of just $79.00 per month for the next 12 months. That is actually $1 cheaper than the competitor, and you don't have to install any new equipment!",
            scoreBonus: 25,
            sentimentImpact: 20,
            crmActions: ['verify_pin'],
            nextNode: 'retention_offer'
          }
        ]
      },
      retention_offer: {
        text: "Wow, $79 a month? That is indeed cheaper, and it saves me the headache of returning routers and scheduling technicians. Are there any hidden fees or contract lock-ins with this rate?",
        sentiment: 'happy',
        complianceId: 'verification',
        options: [
          {
            text: "There are absolutely no hidden service fees! It is a flat $79.00 rate for our high-speed internet and core TV channels. It does come with a standard 12-month loyalty contract agreement to secure this extreme discount. I can apply this loyalty package to your CRM profile right now. (Please click 'Change Plan to Win-Back' on your CRM console to complete this).",
            scoreBonus: 25,
            sentimentImpact: 15,
            nextNode: 'apply_loyalty_plan'
          }
        ]
      },
      apply_loyalty_plan: {
        text: "That sounds excellent. I am happy to agree to the 12-month loyalty lock. Please apply that package. I am glad I called instead of just cancelling online.",
        sentiment: 'happy',
        options: [
          {
            text: "And I am so incredibly happy you called as well, Ms. Chen! I have successfully updated your account. Your new bill starting next month will be exactly $79.00, and I've also waived the $10 processing fee as an extra thank you for your loyalty. Is there anything else I can assist you with today?",
            scoreBonus: 20,
            sentimentImpact: 15,
            nextNode: 'closing_prompt'
          }
        ]
      },
      closing_prompt: {
        text: "No, that is wonderful. Thank you for your amazing service and for saving me money!",
        sentiment: 'happy',
        complianceId: 'solution',
        options: [
          {
            text: "You are most welcome, Ms. Chen! Thank you for staying with the InTalk family. We truly appreciate your business. Have a beautiful day!",
            scoreBonus: 15,
            sentimentImpact: 10,
            nextNode: 'call_complete'
          }
        ]
      },
      call_complete: {
        text: "[Call disconnected. Customer hung up happily.]",
        sentiment: 'happy',
        complianceId: 'closing',
        options: []
      }
    }
  }
];

export default function CallSimulatorView({ studentName, specialty, onPageChange }: CallSimulatorViewProps) {
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [gameState, setGameState] = useState<'selection' | 'ringing' | 'connected' | 'completed'>('selection');
  
  // Game states
  const [currentNode, setCurrentNode] = useState<string>('start');
  const [chatHistory, setChatHistory] = useState<{ sender: 'customer' | 'agent'; text: string }[]>([]);
  const [crmState, setCrmState] = useState<Scenario['crmData'] | null>(null);
  const [score, setScore] = useState<number>(100); // starts with base
  const [scoresList, setScoresList] = useState<number[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Voice Input States (Speech Recognition)
  const [isListening, setIsListening] = useState<boolean>(false);
  const [typedResponse, setTypedResponse] = useState<string>('');
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  
  // Compliance tracking states
  const [compliance, setCompliance] = useState<{
    greeting: boolean;
    verification: boolean;
    solution: boolean;
    closing: boolean;
  }>({
    greeting: false,
    verification: false,
    solution: false,
    closing: false
  });

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize browser speech recognition if supported
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechGen = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechGen) {
        const rec = new SpeechGen();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-US';

        rec.onstart = () => {
          setIsListening(true);
          setRecognitionError(null);
        };

        rec.onresult = (event: any) => {
          const resultText = event.results[0][0].transcript;
          setTypedResponse(prev => (prev + ' ' + resultText).trim());
        };

        rec.onerror = (event: any) => {
          console.error("Speech Recognition Error:", event.error);
          setRecognitionError(`Mic error: ${event.error}`);
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      setRecognitionError("Speech Recognition is not supported in this browser. Please type your responses.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Text-to-speech speak function
  const speakText = (text: string) => {
    if (isMuted || typeof window === 'undefined') return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();

    // Clean brackets or metadata from speech
    const cleanText = text.replace(/\[.*?\]/g, '').replace(/\(.*?\)/g, '').trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-US';
    
    // Try to find a natural-sounding English voice
    const voices = window.speechSynthesis.getVoices();
    const optimalVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural')));
    if (optimalVoice) {
      utterance.voice = optimalVoice;
    }
    
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  // Trigger speech when connected node text updates
  useEffect(() => {
    if (gameState === 'connected' && selectedScenario) {
      const currentText = selectedScenario.dialogueTree[currentNode]?.text;
      if (currentText) {
        speakText(currentText);
      }
    }
  }, [currentNode, gameState]);

  // Handle auto scroll inside chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Call timer effect
  useEffect(() => {
    if (gameState === 'connected') {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (gameState === 'selection') {
        setCallDuration(0);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [gameState]);

  const handleStartScenario = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setCrmState({ ...scenario.crmData });
    setGameState('ringing');
    setChatHistory([]);
    setCurrentNode('start');
    setScore(100);
    setScoresList([]);
    setCompliance({
      greeting: false,
      verification: false,
      solution: false,
      closing: false
    });
    setTypedResponse('');

    // Cancel any ongoing speaking
    if (typeof window !== 'undefined') {
      window.speechSynthesis.cancel();
    }
  };

  const handleAnswerCall = () => {
    setGameState('connected');
    if (selectedScenario) {
      const initialText = selectedScenario.dialogueTree['start'].text;
      setChatHistory([
        { sender: 'customer', text: initialText }
      ]);
    }
  };

  const handleSelectOption = (option: {
    text: string;
    scoreBonus: number;
    sentimentImpact: number;
    nextNode: string;
    crmActions?: string[];
  }) => {
    // Stop speech synthesis on selection
    if (typeof window !== 'undefined') {
      window.speechSynthesis.cancel();
    }

    // Replace [Agent] placeholder with active student's name
    const agentFormattedText = option.text.replace('[Agent]', studentName);

    // Append user response to history
    setChatHistory(prev => [
      ...prev,
      { sender: 'agent', text: agentFormattedText }
    ]);

    // Apply score impact
    const newScore = Math.max(0, Math.min(100, score + option.scoreBonus - 10)); // simple penalty offset
    setScore(newScore);
    setScoresList(prev => [...prev, newScore]);

    // Process CRM actions if any
    if (option.crmActions && crmState) {
      const updatedCrm = { ...crmState };
      if (option.crmActions.includes('verify_pin')) {
        updatedCrm.verified = true;
      }
      setCrmState(updatedCrm);
    }

    // Delay the customer's response slightly for realism
    setTimeout(() => {
      const nextNodeData = selectedScenario?.dialogueTree[option.nextNode];
      if (nextNodeData && selectedScenario) {
        setChatHistory(prev => [
          ...prev,
          { sender: 'customer', text: nextNodeData.text }
        ]);
        
        // Track compliance metrics based on dialogue progression
        const updatedCompliance = { ...compliance };
        if (nextNodeData.complianceId) {
          if (nextNodeData.complianceId === 'greeting') updatedCompliance.greeting = true;
          if (nextNodeData.complianceId === 'verification') updatedCompliance.verification = true;
          if (nextNodeData.complianceId === 'solution') updatedCompliance.solution = true;
          if (nextNodeData.complianceId === 'closing') updatedCompliance.closing = true;
        }
        setCompliance(updatedCompliance);

        setCurrentNode(option.nextNode);

        // If nextNode has no options, the call is completed
        if (nextNodeData.options.length === 0) {
          setTimeout(() => {
            setGameState('completed');
          }, 3000);
        }
      }
    }, 1500);
  };

  // Evaluate typed/spoken input dynamically
  const handleSubmitTypedResponse = () => {
    if (!typedResponse.trim() || !selectedScenario) return;

    const textToAnalyze = typedResponse.toLowerCase();
    const currentNodeData = selectedScenario.dialogueTree[currentNode];
    if (!currentNodeData) return;

    // We do simple keyword matching to select the best dialogue option from the current node
    let bestOptionIndex = 0;
    let maxMatchCount = -1;

    currentNodeData.options.forEach((opt, idx) => {
      // split option into keywords
      const keywords = opt.text.toLowerCase()
        .replace(/\[.*?\]/g, '')
        .split(' ')
        .filter(w => w.length > 4); // look at meaningful words

      let matches = 0;
      keywords.forEach(word => {
        if (textToAnalyze.includes(word)) matches++;
      });

      if (matches > maxMatchCount) {
        maxMatchCount = matches;
        bestOptionIndex = idx;
      }
    });

    const selectedOption = currentNodeData.options[bestOptionIndex];
    if (selectedOption) {
      setTypedResponse('');
      handleSelectOption(selectedOption);
    }
  };

  // Simulated CRM button actions (updating the CRM portal live)
  const handleVerifyCrmPin = () => {
    if (crmState) {
      setCrmState(prev => prev ? { ...prev, verified: true } : null);
      setScore(prev => Math.min(100, prev + 10));
    }
  };

  const handleRefundOvercharge = () => {
    if (crmState) {
      setCrmState(prev => prev ? { 
        ...prev, 
        overcharged: false, 
        balance: '$144.99 (Balance Credited)',
        notes: prev.notes + ' \n[CRM UPDATE]: Issued $45.00 billing refund credit.' 
      } : null);
      
      // Auto-compliance checked for custom action
      setScore(prev => Math.min(100, prev + 15));
      
      // If we are currently at explain_and_solve, we progress!
      if (currentNode === 'explain_and_solve' && selectedScenario) {
        // Auto progress to processing_refund
        const nextNodeData = selectedScenario.dialogueTree['processing_refund'];
        if (nextNodeData) {
          setChatHistory(prev => [
            ...prev,
            { sender: 'customer', text: nextNodeData.text }
          ]);
          setCurrentNode('processing_refund');
        }
      }
    }
  };

  const handleResetRouterSignal = () => {
    if (crmState) {
      setCrmState(prev => prev ? { ...prev, routerSignal: 'REBOOTING' } : null);
      
      setTimeout(() => {
        setCrmState(prev => prev ? { 
          ...prev, 
          routerSignal: 'ONLINE', 
          notes: prev.notes + ' \n[CRM UPDATE]: Ping diagnostics completed. Link state ONLINE.' 
        } : null);
        setScore(prev => Math.min(100, prev + 15));

        // If Marcus Brody is waiting for reboot, auto progress!
        if (currentNode === 'signal_reboot' && selectedScenario) {
          const nextNodeData = selectedScenario.dialogueTree['booting_wait'];
          if (nextNodeData) {
            setChatHistory(prev => [
              ...prev,
              { sender: 'customer', text: nextNodeData.text }
            ]);
            setCurrentNode('booting_wait');
          }
        }
      }, 3500);
    }
  };

  const handleCancelCall = () => {
    if (typeof window !== 'undefined') {
      window.speechSynthesis.cancel();
    }
    setGameState('selection');
    setSelectedScenario(null);
    setCrmState(null);
  };

  // Overall calculations
  const totalScore = Math.round(
    scoresList.length > 0 
      ? scoresList.reduce((a, b) => a + b, 0) / scoresList.length 
      : score
  );

  const getBpoGrade = (scorePct: number) => {
    if (scorePct >= 92) return { grade: 'A', desc: 'Outstanding - Quality Auditor Standard', color: 'text-emerald-500' };
    if (scorePct >= 80) return { grade: 'B', desc: 'Satisfactory - BPO Compliant', color: 'text-indigo-600' };
    if (scorePct >= 70) return { grade: 'C', desc: 'Needs Improvement - Refined Empathy Needed', color: 'text-amber-500' };
    return { grade: 'F', desc: 'Critical Fail - Protocol Infraction', color: 'text-rose-600' };
  };

  const gradeInfo = getBpoGrade(totalScore);

  return (
    <div id="call-simulator-workspace" className="p-4 sm:p-8 space-y-8 animate-fade-in max-w-7xl mx-auto">
      
      {/* Return header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleCancelCall()}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500 cursor-pointer transition-all"
            title="Return to LMS Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-950 tracking-tight">Interactive Call Simulator</h1>
            <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block font-mono mt-0.5">QA Grading and CRM Training Console</p>
          </div>
        </div>

        {/* Audio Mute buttons & mic support */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-all ${
              isMuted 
                ? 'bg-rose-50 border-rose-100 text-rose-600 hover:bg-rose-100' 
                : 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isMuted ? 'Muted' : 'Voice Active'}</span>
          </button>
        </div>
      </div>

      {/* VIEW A: SCENARIO SELECTION */}
      {gameState === 'selection' && (
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-md">
            <div className="absolute right-0 bottom-0 p-8 opacity-5 pointer-events-none">
              <Phone className="w-72 h-72 rotate-12" />
            </div>
            <div className="relative z-10 max-w-2xl space-y-3">
              <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider font-mono">
                Voice Lab Studio
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Train on Real-World BPO Scenarios</h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Test your customer service abilities in high-pressure call center scenarios. Maintain positive customer sentiment, adhere strictly to security verification protocols, and execute dynamic actions on the integrated CRM console to resolve issues efficiently.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SCENARIOS.map((scenario) => (
              <div 
                key={scenario.id} 
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col justify-between hover:border-indigo-300 hover:shadow-md transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-black text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {scenario.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm ${
                      scenario.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-700' :
                      scenario.difficulty === 'Medium' ? 'bg-amber-50 text-amber-700' :
                      'bg-rose-50 text-rose-700'
                    }`}>
                      {scenario.difficulty} Mode
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base tracking-tight leading-tight">{scenario.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">{scenario.description}</p>
                  
                  <div className="border-t border-slate-100 pt-3 space-y-1 text-xs">
                    <div className="text-slate-400 font-bold">PRIMARY OBJECTIVE:</div>
                    <div className="text-slate-700 font-medium leading-relaxed">{scenario.primaryGoal}</div>
                  </div>
                </div>

                <button
                  onClick={() => handleStartScenario(scenario)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-xs cursor-pointer shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Initialize Call Simulation
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW B: CALL INCOMING / RINGING */}
      {gameState === 'ringing' && selectedScenario && (
        <div className="flex flex-col items-center justify-center py-16 space-y-6 max-w-md mx-auto bg-white border border-slate-200 rounded-2xl shadow-lg relative overflow-hidden">
          {/* Animated rings around the avatar */}
          <div className="absolute inset-0 bg-slate-50/50 -z-10 animate-pulse" />
          
          <div className="w-20 h-20 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 relative">
            <div className="absolute inset-0 rounded-full bg-indigo-400/20 animate-ping" />
            <Phone className="w-8 h-8 animate-bounce" />
          </div>

          <div className="text-center space-y-1.5">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">INCOMING CALL</h2>
            <h3 className="text-xl font-extrabold text-slate-950 tracking-tight">{selectedScenario.customerName}</h3>
            <p className="text-xs text-slate-500 font-mono">{selectedScenario.callerId}</p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-slate-500 text-center max-w-xs leading-relaxed">
            <p className="font-bold text-slate-700 mb-1">Scenario Task:</p>
            {selectedScenario.primaryGoal}
          </div>

          <div className="flex gap-4 w-full px-8 pt-2">
            <button
              onClick={() => setGameState('selection')}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-lg text-xs cursor-pointer transition-all active:scale-[0.98]"
            >
              Decline Call
            </button>
            <button
              onClick={handleAnswerCall}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg text-xs cursor-pointer shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 fill-current" />
              Answer Call
            </button>
          </div>
        </div>
      )}

      {/* VIEW C: CONNECTED ACTIVE CONSOLE */}
      {gameState === 'connected' && selectedScenario && crmState && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: ACTIVE CHAT FEED & INPUTS (lg:span-7) */}
          <div className="lg:col-span-7 flex flex-col h-[650px] bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            
            {/* Top info panel */}
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3.5 h-3.5 rounded-full ${selectedScenario.avatarColor} flex items-center justify-center text-[8px] font-black`}>
                  {selectedScenario.customerName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xs font-bold leading-tight">{selectedScenario.customerName}</h3>
                  <span className="text-[9px] font-mono text-slate-400 block">{selectedScenario.callerId}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>CONNECTED</span>
                </div>
                <div className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Conversation Chat Feed */}
            <div className="flex-grow p-6 overflow-y-auto space-y-4 bg-slate-50/50">
              {chatHistory.map((msg, idx) => {
                const isCustomer = msg.sender === 'customer';
                return (
                  <div 
                    key={idx} 
                    className={`flex gap-3 max-w-[85%] ${isCustomer ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                  >
                    {isCustomer ? (
                      <div className={`w-8 h-8 rounded-full ${selectedScenario.avatarColor} text-white flex items-center justify-center font-bold text-xs shrink-0 select-none`}>
                        {selectedScenario.customerName.charAt(0)}
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 select-none">
                        Me
                      </div>
                    )}

                    <div>
                      <div className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                        isCustomer 
                          ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none' 
                          : 'bg-indigo-600 text-white rounded-tr-none shadow-xs'
                      }`}>
                        {msg.text}
                      </div>
                      
                      {isCustomer && (
                        <button
                          onClick={() => speakText(msg.text)}
                          className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-[10px] font-bold mt-1.5 cursor-pointer ml-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Listen Voice
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Dialogue response interface */}
            <div className="p-4 border-t border-slate-200 space-y-4 bg-white shrink-0">
              
              {/* Type response + Voice Input Row */}
              <div className="flex items-center gap-2">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    value={typedResponse}
                    onChange={(e) => setTypedResponse(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmitTypedResponse()}
                    placeholder="Type your professional response or select one below..."
                    className="w-full border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg pl-3 pr-10 py-2.5 text-xs outline-none transition-all"
                  />
                  
                  {/* Floating Send Arrow */}
                  {typedResponse.trim() && (
                    <button
                      onClick={handleSubmitTypedResponse}
                      className="absolute right-2.5 top-2.5 text-indigo-600 hover:text-indigo-800 font-bold text-xs cursor-pointer"
                    >
                      Send
                    </button>
                  )}
                </div>

                {/* Voice Dictation (Mic) */}
                <button
                  onClick={handleToggleListening}
                  className={`p-2.5 rounded-lg border flex items-center justify-center cursor-pointer transition-all ${
                    isListening 
                      ? 'bg-rose-500 border-rose-600 text-white animate-pulse' 
                      : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                  }`}
                  title={isListening ? "Listening... Click to stop" : "Use Microphone to speak your response!"}
                >
                  {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
              </div>

              {recognitionError && (
                <p className="text-[10px] text-rose-500 font-semibold">{recognitionError}</p>
              )}

              {/* Dialogue Tree Suggested Choices */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block font-mono">
                  Suggested Responses (BPO Training Guide)
                </span>
                
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {selectedScenario.dialogueTree[currentNode]?.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(option)}
                      className="w-full text-left bg-indigo-50/40 border border-indigo-100 hover:bg-indigo-50/80 hover:border-indigo-300 text-slate-800 p-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex justify-between items-start gap-3 select-none active:scale-[0.98]"
                    >
                      <span className="leading-relaxed flex-grow">
                        {option.text.replace('[Agent]', studentName)}
                      </span>
                      <span className={`text-[9px] font-mono uppercase font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                        option.scoreBonus >= 20 ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        option.scoreBonus >= 10 ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                        'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        +{option.scoreBonus} pts
                      </span>
                    </button>
                  ))}

                  {(!selectedScenario.dialogueTree[currentNode] || selectedScenario.dialogueTree[currentNode]?.options.length === 0) && (
                    <div className="text-center py-4 text-xs text-slate-400 font-medium">
                      Customer is wrapping up... please wait or review scorecard.
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: INTERACTIVE CRM PANEL & COMPLIANCE HUD (lg:span-5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Live performance and sentiment indicators */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider font-mono">Live Session HUD</h4>
                <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-mono text-[10px] text-indigo-700 font-extrabold">
                  <TrendingUp className="w-3 h-3" />
                  <span>SCORE: {score}/100</span>
                </div>
              </div>

              {/* Customer frustration meter */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 font-bold">Caller Sentiment:</span>
                  <span className="font-extrabold flex items-center gap-1">
                    {selectedScenario.dialogueTree[currentNode]?.sentiment === 'angry' && <span className="text-rose-500">Highly Frustrated 😠</span>}
                    {selectedScenario.dialogueTree[currentNode]?.sentiment === 'neutral' && <span className="text-amber-500">De-escalated / Calm 😐</span>}
                    {selectedScenario.dialogueTree[currentNode]?.sentiment === 'happy' && <span className="text-emerald-500">Satisfied & Cooperative 😊</span>}
                  </span>
                </div>
                
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-2.5 rounded-full transition-all duration-500 ${
                      selectedScenario.dialogueTree[currentNode]?.sentiment === 'angry' ? 'bg-rose-500 w-[85%]' :
                      selectedScenario.dialogueTree[currentNode]?.sentiment === 'neutral' ? 'bg-amber-400 w-[50%]' :
                      'bg-emerald-500 w-[10%]'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Interactive CRM Console */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 shrink-0">
                <Database className="w-5 h-5 text-indigo-600" />
                <div>
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider font-mono">CRM Portal Workspace</h4>
                  <p className="text-[9px] font-bold text-slate-400 mt-0.5">Real-time Account Actions & Profile Diagnostics</p>
                </div>
              </div>

              {/* Account Details */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block font-bold text-[9px] uppercase">Account ID</span>
                  <span className="text-slate-800 font-mono font-bold mt-0.5 block">{crmState.accountNum}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block font-bold text-[9px] uppercase">Security Status</span>
                  <span className={`font-bold mt-0.5 inline-flex items-center gap-1 text-[10px] ${
                    crmState.verified ? 'text-emerald-600' : 'text-rose-500 animate-pulse'
                  }`}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {crmState.verified ? 'VERIFIED' : 'UNVERIFIED'}
                  </span>
                </div>
              </div>

              {/* CRM Dynamic Specs depending on Scenario */}
              <div className="space-y-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100 text-xs">
                
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-bold uppercase text-[9px]">Active Subscription:</span>
                  <span className="text-slate-800 font-extrabold">{crmState.subscription}</span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-bold uppercase text-[9px]">Account Balance:</span>
                  <span className={`font-mono font-extrabold ${crmState.overcharged ? 'text-rose-600 font-black' : 'text-slate-800'}`}>
                    {crmState.balance}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400 font-bold uppercase text-[9px]">Line Link Ping:</span>
                  <span className={`font-extrabold inline-flex items-center gap-1 text-[10px] ${
                    crmState.routerSignal === 'ONLINE' ? 'text-emerald-600' :
                    crmState.routerSignal === 'REBOOTING' ? 'text-amber-500 animate-spin' :
                    'text-rose-500 font-black'
                  }`}>
                    {crmState.routerSignal === 'REBOOTING' ? <RefreshCw className="w-3.5 h-3.5" /> : <div className={`w-2 h-2 rounded-full ${crmState.routerSignal === 'ONLINE' ? 'bg-emerald-500' : 'bg-rose-500'}`} />}
                    {crmState.routerSignal}
                  </span>
                </div>

                {/* Billing details if applicable */}
                {selectedScenario.id === 'billing-dispute' && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-slate-400 font-bold uppercase text-[9px] block">Invoice Logs:</span>
                    <div className="bg-white p-2 rounded border border-slate-100 font-mono text-[10px] flex justify-between">
                      <span className="text-slate-500">July Charge (Premature discount expiry):</span>
                      <span className="text-rose-600 font-bold">{crmState.recentCharge}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic CRM Action Controls */}
              <div className="space-y-2 pt-2">
                <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">Agent CRM Tools</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleVerifyCrmPin}
                    disabled={crmState.verified}
                    className="bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 disabled:opacity-50 font-bold py-2 px-2.5 rounded-lg text-[10px] cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                    Verify Caller PIN
                  </button>

                  {selectedScenario.id === 'billing-dispute' && (
                    <button
                      onClick={handleRefundOvercharge}
                      disabled={!crmState.overcharged || !crmState.verified}
                      className="bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 disabled:opacity-50 font-bold py-2 px-2.5 rounded-lg text-[10px] cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-rose-500" />
                      Apply $45 Refund
                    </button>
                  )}

                  {selectedScenario.id === 'technical-outage' && (
                    <button
                      onClick={handleResetRouterSignal}
                      disabled={crmState.routerSignal === 'ONLINE' || crmState.routerSignal === 'REBOOTING' || !crmState.verified}
                      className="bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 disabled:opacity-50 font-bold py-2 px-2.5 rounded-lg text-[10px] cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-indigo-600" />
                      Reset Router Signal
                    </button>
                  )}

                  {selectedScenario.id === 'customer-retention' && (
                    <button
                      onClick={handleRefundOvercharge} // using refund triggers plan save
                      disabled={!crmState.verified}
                      className="bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 disabled:opacity-50 font-bold py-2 px-2.5 rounded-lg text-[10px] cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Award className="w-3.5 h-3.5 text-emerald-500" />
                      Change Plan to Win-Back
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setScore(prev => Math.max(0, prev - 10));
                      alert("Supervisor transfer requested. Quality penalty: -10 pts.");
                    }}
                    className="bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-300 text-slate-700 font-bold py-2 px-2.5 rounded-lg text-[10px] cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                    Escalate Supervisor
                  </button>
                </div>
              </div>
            </div>

            {/* Quality Assurance Protocol Checklists */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider font-mono border-b border-slate-100 pb-2">
                QA Compliancy Checklist
              </h4>
              
              <div className="space-y-2.5 text-xs font-semibold">
                
                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                    compliance.greeting 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-300 text-transparent bg-slate-50'
                  }`}>
                    <Check className="w-3 h-3" />
                  </div>
                  <span className={compliance.greeting ? 'text-slate-900 font-bold' : 'text-slate-400'}>
                    Aesthetic Greeting & Empathy Intro
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                    compliance.verification 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-300 text-transparent bg-slate-50'
                  }`}>
                    <Check className="w-3 h-3" />
                  </div>
                  <span className={compliance.verification ? 'text-slate-900 font-bold' : 'text-slate-400'}>
                    Secure Verification Completed (PIN matched in CRM)
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                    compliance.solution 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-300 text-transparent bg-slate-50'
                  }`}>
                    <Check className="w-3 h-3" />
                  </div>
                  <span className={compliance.solution ? 'text-slate-900 font-bold' : 'text-slate-400'}>
                    Dynamic Solution Applied (CRM action committed)
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                    compliance.closing 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-300 text-transparent bg-slate-50'
                  }`}>
                    <Check className="w-3 h-3" />
                  </div>
                  <span className={compliance.closing ? 'text-slate-900 font-bold' : 'text-slate-400'}>
                    Polite Close & Brand Representation
                  </span>
                </div>

              </div>
            </div>

            <button
              onClick={() => {
                if (confirm("Are you sure you want to hang up? This terminates your active session scoring.")) {
                  setGameState('completed');
                }
              }}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <PhoneOff className="w-4 h-4" />
              Terminate Active Call
            </button>

          </div>

        </div>
      )}

      {/* VIEW D: EVALUATION / QA SCORECARD */}
      {gameState === 'completed' && selectedScenario && (
        <div className="max-w-2xl mx-auto space-y-6">
          
          <div className="bg-slate-900 border-2 border-indigo-500/30 text-white rounded-2xl p-8 relative overflow-hidden space-y-6 shadow-xl text-center">
            
            {/* Header info */}
            <div className="space-y-2">
              <div className="w-14 h-14 rounded-full bg-indigo-500/15 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30 animate-pulse">
                <Award className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-extrabold tracking-tight">Call Performance Scorecard</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider font-mono">BPO Quality Assurance Audit Result</p>
            </div>

            {/* Large score display */}
            <div className="py-4 border-y border-slate-800/80 max-w-sm mx-auto flex items-center justify-around">
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-bold font-mono">QA GRADE</span>
                <span className={`text-5xl font-black ${gradeInfo.color} block mt-1`}>{gradeInfo.grade}</span>
              </div>
              <div className="h-12 w-[1px] bg-slate-800" />
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-bold font-mono">COMPLIANCE</span>
                <span className="text-3xl font-black text-white block mt-1">
                  {Math.round(
                    ((compliance.greeting ? 1 : 0) + 
                    (compliance.verification ? 1 : 0) + 
                    (compliance.solution ? 1 : 0) + 
                    (compliance.closing ? 1 : 0)) * 25
                  )}%
                </span>
              </div>
              <div className="h-12 w-[1px] bg-slate-800" />
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider block font-bold font-mono">AVG SCORE</span>
                <span className="text-3xl font-black text-white block mt-1">{totalScore}%</span>
              </div>
            </div>

            {/* Custom evaluator critique paragraphs */}
            <div className="text-left bg-slate-950/60 p-5 rounded-xl border border-slate-800/40 text-xs leading-relaxed space-y-3">
              <span className="font-extrabold text-indigo-400 uppercase font-mono text-[9px] tracking-widest block">QA Auditor Evaluation Log:</span>
              
              <div className="space-y-2 font-medium text-slate-300">
                <p>
                  <strong>Agent Representative:</strong> {studentName} <br />
                  <strong>Customer File:</strong> {selectedScenario.customerName} ({selectedScenario.id}) <br />
                  <strong>Call Duration:</strong> {Math.floor(callDuration / 60)}m {callDuration % 60}s
                </p>

                <p className="border-t border-slate-800 pt-2 text-slate-300 leading-relaxed">
                  {totalScore >= 90 ? (
                    `Excellent job, Agent ${studentName}! You demonstrated an exceptional grasp of professional communication standards. Your introductory greeting was highly polished, comforting the client immediately. You successfully verified the caller's secure credential (PIN) prior to executing account modification. By navigating the custom CRM console with high speed and applying the necessary solution, you completed the objective effortlessly. Magnificent performance.`
                  ) : totalScore >= 75 ? (
                    `Good effort, ${studentName}. You handled the call with solid capability and followed core compliance guidelines. There are slight opportunities to improve: make sure to fully calm the customer's initial anger prior to requesting account details, and ensure security protocols are explained clearly as data-safety requirements rather than speed obstacles. Continue practicing to achieve Master Auditor tier!`
                  ) : (
                    `Session completed. The call was resolved, but several quality-assurance compliance standards were missed. To operate in live client-facing environments, you must secure the customer's ID PIN correctly before completing changes. Be sure to avoid dry or defensive phrasing. Review the training unit notes on active empathy and re-try this scenario to boost your score.`
                  )}
                </p>
              </div>

              {/* Stars indicator */}
              <div className="flex gap-1.5 pt-2 border-t border-slate-800">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`w-4 h-4 ${
                      star <= Math.round(totalScore / 20) 
                        ? 'text-amber-400 fill-current' 
                        : 'text-slate-800'
                    }`} 
                  />
                ))}
              </div>
            </div>

            {/* Call action triggers */}
            <div className="flex gap-4 max-w-md mx-auto pt-2">
              <button
                onClick={() => setGameState('selection')}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 rounded-lg text-xs cursor-pointer transition-all active:scale-[0.98]"
              >
                Choose Another Scenario
              </button>
              
              <button
                onClick={() => onPageChange('achievements')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-lg text-xs cursor-pointer shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
              >
                <Award className="w-4 h-4 text-indigo-200" />
                View Badges & Badging
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
