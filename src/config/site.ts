export interface WorkflowStep {
  number: string;
  title: string;
  summary: string;
}

export interface ProviderSpec {
  id: string;
  name: string;
  tag: string;
  bestFor: string;
  capabilities: string[];
  models: string;
}

export interface FaqEntry {
  category: string;
  question: string;
  answer: string;
}

export interface ReleaseHighlight {
  id: string;
  title: string;
  summary: string;
  tag: string;
}

export const SITE_CONFIG = {
  SITE_NAME: 'VEERA AI',
  FULL_NAME: 'Veera AI',
  HERO_HEADLINE: 'VEERA AI',
  HERO_TAGLINE: 'your crush could never',
  SMALL_LABEL: 'NATIVE WINDOWS INTERVIEW ASSISTANT',
  SUPPORTING_TEXT:
    'Real-time speech transcription, visual screenshot problem solving, Quick Query multimodal document QA, resume-grounded reasoning, and hardware-excluded desktop visibility — powered by your own API keys.',
  PRIMARY_CTA: 'Download for Windows',
  SECONDARY_CTA: 'Explore product',

  // Public release metadata pointing directly to verified v3.2.3 manual setup package
  DOWNLOAD_URL: 'https://github.com/Dhanushraagav/Veera-AI-Downloads/raw/refs/heads/main/Veera-AI-3.2.3-x64-setup.exe',
  INSTALLER_FILENAME: 'Veera-AI-3.2.3-x64-setup.exe',
  INSTALLER_SIZE: '5.29 MB',
  VERSION: '3.2.3',
  MANUAL_INSTALL_NOTE: 'Manual Setup Release • Zero-Focus Alt+T Type Mode & Hotkey Update • Upgrade from v3.0.1–v3.2.1',
  SUPPORTED_PLATFORM: 'Windows 10 / Windows 11',
  ARCHITECTURE: '64-bit (x64) Windows Desktop App',
  REQUIREMENTS: 'Windows 10 (Build 19041+) or Windows 11 (64-bit), 4 GB RAM minimum',

  RELEASE_HIGHLIGHTS: [
    {
      id: 'quick-query',
      title: 'Quick Query Zero-Focus Type Mode (Alt+T)',
      summary:
        'Third dedicated Live Session tab with stealth-safe non-activating Paste, Screenshot, local document QA, and Alt+T keyboard interception without exiting browser fullscreen.',
      tag: 'NEW IN v3.2.3',
    },
    {
      id: 'doc-qa',
      title: 'Document-Based Question Answering',
      summary:
        'Local extraction and BM25 + Q&A retrieval across PDF, DOCX, XLSX, CSV, TXT, and Markdown files with page and worksheet source citations.',
      tag: 'LOCAL RAG',
    },
    {
      id: 'intent-adaptive',
      title: 'Intent-Adaptive & Structured Responses',
      summary:
        'Automatically tailors conceptual explanations without unsolicited boilerplate programs while rendering syntax-highlighted code, Markdown tables, and clean numbered lists.',
      tag: 'PRECISION',
    },
    {
      id: 'resume-parser',
      title: 'Intelligent Local Resume Parsing',
      summary:
        'PDF.js & DOCX section extraction recovers candidate names, multi-word technical skills, projects, experience, and education locally inside balanced Session Setup cards.',
      tag: 'ACCURACY',
    },
    {
      id: 'carbon-silver',
      title: 'Carbon & Silver UI + Silver V Monogram',
      summary:
        'Unified monochromatic #0C0C0C / #1C1C1C / #E5E5E5 palette and redesigned geometric Silver V branding across desktop, taskbar, and Live Session.',
      tag: 'DESIGN',
    },
    {
      id: 'live-transcription',
      title: 'Hotkeys, Single-Instance & Live STT',
      summary:
        'Single-instance focus lock prevents stacked windows, Alt+D & Ctrl+D global hotkeys work reliably, plus bounded PCM audio coalescing and one-click Get API Key links.',
      tag: 'RELIABILITY',
    },
  ] as ReleaseHighlight[],

  SYSTEM_REQUIREMENTS: [
    { label: 'Operating System', value: 'Windows 10 / 11 (64-bit)' },
    { label: 'Runtime', value: 'Tauri 2.x + Rust + WebView2' },
    { label: 'Processor', value: 'Intel Core i3 / AMD Ryzen 3 or higher' },
    { label: 'Memory', value: '4 GB RAM minimum' },
    { label: 'Installer Size', value: '5.29 MB standalone setup' },
    { label: 'API Credentials', value: 'Personal BYOK keys via Windows DPAPI' },
  ],

  WORKFLOW_STEPS: [
    {
      number: '01',
      title: 'Configure Keys & Context',
      summary:
        'Use direct provider portal links to save Gemini, Groq, OpenRouter, or Cloudflare credentials in Windows DPAPI storage, upload your resume, and add target role details.',
    },
    {
      number: '02',
      title: 'Listen, Capture, or Query',
      summary:
        'Capture live microphone and system audio continuously, crop on-screen coding or MCQ challenges, or attach PDF/Office documents and screenshots inside Quick Query.',
    },
    {
      number: '03',
      title: 'Reason & Review',
      summary:
        'Read intent-adaptive Markdown conclusions, optimal code with Big-O complexity, or cited document and resume answers inside the Carbon & Silver workspace.',
    },
  ] as WorkflowStep[],

  SUPPORTED_PROVIDERS: [
    {
      id: 'groq',
      name: 'Groq',
      tag: 'Low-Latency LPU & Whisper',
      bestFor: 'Fast Whisper English transcription and low-latency reasoning for live coding and technical questions.',
      capabilities: ['Whisper STT', 'Text & Coding', 'Vision Models'],
      models: 'Whisper Large v3 • GPT-OSS 120B • Qwen 3.8 Vision',
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      tag: 'Multimodal Vision & Audio',
      bestFor: 'Multimodal screenshot extraction, coding synthesis, architectural reasoning, and native audio fallback.',
      capabilities: ['Multimodal Vision', 'Audio Fallback', 'High Reasoning'],
      models: 'Gemini 2.5 Flash • Gemini Flash Latest • Gemini 2.5 Pro',
    },
    {
      id: 'openrouter',
      name: 'OpenRouter',
      tag: 'Multi-Model Gateway',
      bestFor: 'Unified routing across free and pay-as-you-go open weights for resilient quota failover.',
      capabilities: ['Vision Gateway', 'Coding Models', 'Backup Pool'],
      models: 'Gemma 4 • Nemotron Omni • Free & Paid Tiers',
    },
    {
      id: 'cloudflare',
      name: 'Cloudflare Workers AI',
      tag: 'Edge Serverless Inference',
      bestFor: 'Direct account-bound edge inference for code generation and vision extraction using your Account ID and API token.',
      capabilities: ['Edge Vision', 'Qwen Coder 32B', 'Llama 3.3 70B'],
      models: 'Llama 3.2 11B Vision • Qwen 2.5 Coder 32B • Llama 3.3 70B',
    },
  ] as ProviderSpec[],

  FAQS: [
    {
      category: 'Stealth & Screen Share',
      question: 'How does Veera stay hidden during Zoom, Microsoft Teams, or Google Meet screen shares?',
      answer:
        'Veera uses native Windows Desktop Window Manager capture exclusion (SetWindowDisplayAffinity with WDA_EXCLUDEFROMCAPTURE). During screen capture or video calls, Windows excludes the HUD window at the compositor level so interviewers see only your workspace.',
    },
    {
      category: 'Stealth & Screen Share',
      question: 'What does the Ctrl + D global hotkey do?',
      answer:
        'Ctrl + D toggles the desktop overlay visibility from anywhere on Windows without disturbing active focus in your browser or IDE. Audio capture and transcription continue uninterrupted while the overlay is hidden.',
    },
    {
      category: 'Keys & Providers',
      question: 'Which AI providers are supported with personal API keys (BYOK)?',
      answer:
        'Veera natively supports personal API credentials for Google Gemini, Groq, OpenRouter, and Cloudflare Workers AI. You can launch each provider’s official key creation portal directly from onboarding and Settings while managing keys in Windows DPAPI.',
    },
    {
      category: 'Quick Query & Documents',
      question: 'How does Quick Query handle uploaded documents, screenshots, and typing?',
      answer:
        'In Veera AI v3.2.2, Quick Query locally extracts and indexes PDF, DOCX, XLSX, CSV, TXT, and Markdown files for grounded Q&A with page or worksheet citations alongside non-activating Paste/Capture and Alt+T zero-focus typing. Note: v3.2.2 requires manual installer download to upgrade from earlier versions.',
    },
    {
      category: 'Audio & Transcription',
      question: 'How does live audio capture work across microphones and meetings?',
      answer:
        'You can capture from your Microphone, System Audio (native Windows WASAPI loopback), or both simultaneously. Live speech is transcribed in English in real time and passed into question detection cleanly.',
    },
    {
      category: 'General',
      question: 'Is Veera AI free to use, and how do voluntary contributions work?',
      answer:
        'Veera AI is 100% free for everyone with no subscriptions, automatic renewals, or locked features. All desktop features work with your own API keys, and optional one-time contributions on the Support section simply help fund ongoing development.',
    },
    {
      category: 'General',
      question: 'How does resume and job context personalization work?',
      answer:
        'Before starting a session, you can upload your PDF, DOCX, or TXT resume locally and enter the company and role description. Veera parses skills, projects, and experience locally so suggested answers ground technical and behavioral responses in your actual work.',
    },
    {
      category: 'Privacy & Security',
      question: 'Where are my API keys, resume, and session transcripts stored?',
      answer:
        'Your provider keys are encrypted on your PC using the native Windows Data Protection API (DPAPI). Network requests connect directly from your Windows client to your selected provider endpoints over HTTPS/TLS with zero Veera intermediary relay servers.',
    },
  ] as FaqEntry[],
} as const;
