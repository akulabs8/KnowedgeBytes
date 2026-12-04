const { createClient } = require('@supabase/supabase-js');
// import { supabase } from '../../supabaseConfig.js';

// --- 1. SETUP YOUR KEYS ---
const SUPABASE_URL = 'https://giwzmlqhephfwkzgvyvt.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdpd3ptbHFoZXBoZndremd2eXZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMTI5NjcsImV4cCI6MjA3OTg4ODk2N30.FIFf4mJhunLTEoeE3L_39faGV3Nxu77Ymnu0cALSQp0';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);


// ==========================================
// 2. THE TECH CONTENT (Modules + Cards + Quiz)
// ==========================================
const BATCH_DATA = [
  // ==========================================
  // NEW CATEGORY: AI & LLMs
  // ==========================================
  {
    title: "How LLMs Work (Transformers)",
    category: "AI & LLMs",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485",
        content_text: "Large Language Models (LLMs) like GPT are built on the 'Transformer' architecture. Unlike older models that read text left-to-right, Transformers pay 'Attention' to all words in a sentence simultaneously."
      },
      {
        order_index: 1,
        image_url: "https://images.unsplash.com/photo-1677442136019-21780ecad995",
        content_text: "Tokenization: LLMs don't read words; they read 'tokens' (chunks of characters). The word 'smart' might be one token, but 'smartphones' might be two: 'smart' + 'phones'. They predict the next token based on probability."
      },
      {
        order_index: 2,
        image_url: null,
        content_text: "Context Window: This is the model's 'short-term memory'. If the context window is 8,000 tokens, the model forgets anything you said before those last 8,000 tokens."
      }
    ],
    questions: [
      {
        question_text: "What architecture are modern LLMs based on?",
        options: ["RNN", "LSTM", "Transformer", "CNN"],
        correct_answer_index: 2
      },
      {
        question_text: "LLMs predict the next ______.",
        options: ["Sentence", "Token", "Paragraph", "Pixel"],
        correct_answer_index: 1
      },
      {
        question_text: "What happens when text exceeds the Context Window?",
        options: ["The model crashes", "It processes it faster", "The model 'forgets' the earliest text", "It upgrades to GPT-5"],
        correct_answer_index: 2
      }
    ]
  },
  {
    title: "RAG: Retrieval Augmented Generation",
    category: "AI & LLMs",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb",
        content_text: "LLMs hallucinate because they only know what they were trained on. RAG solves this by connecting the LLM to your private data (like company PDFs or databases)."
      },
      {
        order_index: 1,
        image_url: null,
        content_text: "Step 1 (Retrieval): When you ask a question, the system searches your private database for relevant snippets. Step 2 (Augmentation): It pastes those snippets into the prompt sent to the LLM."
      },
      {
        order_index: 2,
        image_url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
        content_text: "Step 3 (Generation): The LLM answers your question using *only* the facts provided in the prompt. This drastically reduces fake answers (hallucinations)."
      }
    ],
    questions: [
      {
        question_text: "What is the main problem RAG solves?",
        options: ["Slow speed", "Hallucinations / Outdated Knowledge", "High cost", "Poor grammar"],
        correct_answer_index: 1
      },
      {
        question_text: "In RAG, where does the 'Truth' come from?",
        options: ["The LLM's training data", "Retrieved external documents", "Random guess", "The user's intuition"],
        correct_answer_index: 1
      }
    ]
  },
  {
    title: "Prompt Engineering Basics",
    category: "AI & LLMs",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a",
        content_text: "The quality of an AI's output depends on the quality of your input. 'Zero-Shot' prompting is asking directly: 'Translate this.' 'Few-Shot' prompting is giving examples first: 'English: Hello -> Spanish: Hola. English: Dog -> Spanish: ...'"
      },
      {
        order_index: 1,
        image_url: null,
        content_text: "Chain of Thought: For complex math or logic, ask the AI to 'Think step by step'. This forces the model to generate intermediate reasoning, which significantly improves accuracy."
      }
    ],
    questions: [
      {
        question_text: "Giving the AI examples before asking it to do a task is called...",
        options: ["Zero-Shot Prompting", "Few-Shot Prompting", "Bad Prompting", "Fine Tuning"],
        correct_answer_index: 1
      },
      {
        question_text: "What phrase often improves logic reasoning?",
        options: ["Please help me", "Think step by step", "Answer quickly", "Ignore previous instructions"],
        correct_answer_index: 1
      }
    ]
  },

  // ==========================================
  // EXISTING CATEGORIES (Enhanced)
  // ==========================================
  {
    title: "Database Sharding",
    category: "System Design",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.ctfassets.net/spoqsaf9291f/1DX7ZrgbAjNhpjhp1g4yFN/9781390a19c619e96a0420f1a0a12807/sharding-thumb.png",
        content_text: "When a database gets too big (TB of data), a single server cannot handle the load. Sharding is the process of splitting a single logical database into smaller, distinct chunks called 'shards' across multiple servers."
      },
      {
        order_index: 1,
        image_url: "https://media.geeksforgeeks.org/wp-content/uploads/20231228162624/Sharding.jpg", 
        content_text: "" // Image Only for Diagram
      },
      {
        order_index: 2,
        image_url: null,
        content_text: "Horizontal Partitioning: We usually shard by a 'Shard Key' (like UserID). Users 1-1000 go to Server A, Users 1001-2000 go to Server B. Caution: This makes 'Joins' across shards very difficult and complex."
      }
    ],
    questions: [
      {
        question_text: "What is the primary goal of Sharding?",
        options: ["Data Encryption", "Horizontal Scaling", "Vertical Scaling", "UI Improvement"],
        correct_answer_index: 1
      },
      {
        question_text: "What makes Sharding difficult?",
        options: ["It requires AI", "Cross-shard Joins are complex", "Storage is expensive", "It slows down read speed"],
        correct_answer_index: 1
      },
      {
        question_text: "What determines which server data goes to?",
        options: ["Randomness", "Shard Key", "Time of day", "Admin manual entry"],
        correct_answer_index: 1
      }
    ]
  },
  {
    title: "Virtual DOM Explained",
    category: "Frontend",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.unsplash.com/photo-1633356122544-f134324a6cee",
        content_text: "Updating the real DOM (the browser's HTML tree) is slow. Frameworks like React use a 'Virtual DOM'—a lightweight JavaScript copy of the real DOM—to optimize performance."
      },
      {
        order_index: 1,
        image_url: "https://images.unsplash.com/photo-1555099962-4199c345e5dd", 
        content_text: "Diffing: When state changes, React updates the Virtual DOM first. It compares the new V-DOM with the old one to calculate the minimum number of changes needed."
      },
      {
        order_index: 2,
        image_url: null,
        content_text: "Reconciliation: Once the 'Diff' is calculated, React batch updates the Real DOM in one go. This prevents the browser from recalculating layout (Reflow) multiple times."
      }
    ],
    questions: [
      {
        question_text: "What does the Virtual DOM optimize?",
        options: ["Network Requests", "DOM Updates", "Server Logic", "CSS Styling"],
        correct_answer_index: 1
      },
      {
        question_text: "What is the process of comparing old and new V-DOM called?",
        options: ["Sharding", "Compiling", "Diffing", "Refactoring"],
        correct_answer_index: 2
      }
    ]
  },
  {
    title: "ACID Properties",
    category: "Backend",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d",
        content_text: "In SQL databases, transactions must be safe. We use ACID. Atomicity: All or Nothing. If one part of a transaction fails, everything rolls back."
      },
      {
        order_index: 1,
        image_url: null,
        content_text: "Consistency ensures the DB moves from one valid state to another. Isolation ensures concurrent transactions don't interfere. Durability means saved data survives power loss."
      },
      {
        order_index: 2,
        image_url: "https://i.ytimg.com/vi/GAe5oB742dw/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLB99TKv6nh5HmhTZchATIF_HIVXjQ",
        content_text: "NoSQL databases often sacrifice ACID for speed (BASE model), which is why banking systems prefer SQL for financial ledgers. Although some NoSQL DB's like DynamoDB do support strong consistency"
      }
    ],
    questions: [
      {
        question_text: "What does 'A' stand for in ACID?",
        options: ["Availability", "Accuracy", "Atomicity", "Authorization"],
        correct_answer_index: 2
      },
      {
        question_text: "If a power failure happens after a commit, which property ensures data is safe?",
        options: ["Atomicity", "Durability", "Isolation", "Consistency"],
        correct_answer_index: 1
      },
      {
        question_text: "Banks generally prefer ACID compliant databases because...",
        options: ["They are cheaper", "They guarantee data validity", "They are faster", "They use JSON"],
        correct_answer_index: 1
      }
    ]
  },
  {
    title: "Docker vs. VMs",
    category: "DevOps",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.unsplash.com/photo-1605745341112-85968b19335b",
        content_text: "Virtual Machines (VMs) run a full Operating System on top of the host. This is heavy, uses lots of RAM, and takes minutes to boot."
      },
      {
        order_index: 1,
        image_url: "https://www.docker.com/app/uploads/2021/11/docker-containerized-appliction-blue-border_2.png",
        content_text: "Containers (Docker) share the Host OS kernel. They don't need their own OS. They are lightweight (MBs) and start in milliseconds."
      }
    ],
    questions: [
      {
        question_text: "Do Docker containers have their own full Operating System?",
        options: ["Yes", "No, they share the kernel", "Only on Windows", "Only on Linux"],
        correct_answer_index: 1
      },
      {
        question_text: "Which is faster to boot?",
        options: ["Virtual Machine", "Docker Container", "Both are same", "Bare Metal"],
        correct_answer_index: 1
      }
    ]
  },
  {
    title: "Big O: Time Complexity",
    category: "CS Fundamentals",
    cards: [
      {
        order_index: 0,
        image_url: "https://images.unsplash.com/photo-1509228468518-180dd4864904",
        content_text: "Big O Notation describes how an algorithm slows down as data grows. O(1) is constant (instant). O(n) is linear. O(n^2) is exponential (slow!)."
      },
      {
        order_index: 1,
        image_url: null,
        content_text: "Example: Looking up an item in a Hash Map is O(1). Finding a duplicate in an unsorted list by comparing every item to every other item is O(n^2)."
      }
    ],
    questions: [
      {
        question_text: "Which Time Complexity is the fastest?",
        options: ["O(n)", "O(n^2)", "O(1)", "O(log n)"],
        correct_answer_index: 2
      },
      {
        question_text: "Looping through an array once is...",
        options: ["O(1)", "O(n)", "O(n^2)", "O(n!)"],
        correct_answer_index: 1
      },
      {
        question_text: "Nested loops (loop inside a loop) usually result in...",
        options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
        correct_answer_index: 2
      }
    ]
  },
  {
    title: "Load Balancers 101",
    category: "System Design",
    cards: [
      { order_index: 0, image_url: "https://www.appviewx.com/wp-content/uploads/2021/01/what-is-a-load-balancer.png", content_text: "A Load Balancer acts as a 'traffic cop' sitting in front of your servers. It routes client requests across all servers capable of fulfilling those requests in a manner that maximizes speed and capacity utilization." },
      { order_index: 1, image_url: "https://www.motadata.com/wp-content/uploads/2024/04/Blog-Inner-Key-Benefits-of-Using-a-Load-Balancer.png", content_text: "Algorithms: 'Round Robin' sends requests sequentially. 'Least Connections' sends to the server with the fewest active users. 'IP Hash' ensures a specific user always connects to the same server (sticky session)." },
    ],
    questions: [
      { question_text: "Which algorithm ensures a user always hits the same server?", options: ["Round Robin", "IP Hash", "Random", "FIFO"], correct_answer_index: 1 },
      { question_text: "What is the main purpose of a Load Balancer?", options: ["Store Data", "Distribute Traffic", "Compile Code", "Design UI"], correct_answer_index: 1 }
    ]
  },
  {
    title: "CAP Theorem",
    category: "System Design",
    cards: [
      { order_index: 0, image_url: "https://images.unsplash.com/photo-1506399558188-acca6f8cbf41", content_text: "The CAP Theorem states that a distributed system can only deliver two of three guarantees: Consistency (everyone sees same data), Availability (system is always up), and Partition Tolerance (system works despite network failures)." },
      { order_index: 1, image_url: null, content_text: "You MUST pick Partition Tolerance (P) in distributed systems because networks fail. So your real choice is between CP (Consistency + Partition Tolerance) like Banking, or AP (Availability + Partition Tolerance) like Social Media likes." }
    ],
    questions: [
      { question_text: "Which property is non-negotiable in distributed systems?", options: ["Consistency", "Availability", "Partition Tolerance", "Speed"], correct_answer_index: 2 },
      { question_text: "Social Media likes usually prioritize...", options: ["Consistency (CP)", "Availability (AP)", "None", "Security"], correct_answer_index: 1 }
    ]
  },
  {
    title: "HTTP Status Codes",
    category: "Backend",
    cards: [
      { order_index: 0, image_url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c", content_text: "1xx: Info. 2xx: Success (200 OK). 3xx: Redirect (301 Moved). 4xx: Client Error (404 Not Found, 403 Forbidden). 5xx: Server Error (500 Internal Error, 502 Bad Gateway)." },
      { order_index: 1, image_url: null, content_text: "Memorize the weird ones: 418 'I'm a teapot' (Easter egg). 429 'Too Many Requests' (Rate Limiting). 503 'Service Unavailable' (Server is overloaded/down)." }
    ],
    questions: [
      { question_text: "What family of codes represents a Server Error?", options: ["2xx", "3xx", "4xx", "5xx"], correct_answer_index: 3 },
      { question_text: "What code means 'Not Found'?", options: ["200", "404", "500", "301"], correct_answer_index: 1 }
    ]
  },
  {
    title: "React: useEffect Hook",
    category: "Frontend",
    cards: [
      { order_index: 0, image_url: "https://d585tldpucybw.cloudfront.net/sfimages/default-source/blogs/2022/2022-11/useeffect_hook_description.png?sfvrsn=77353004_3", content_text: "useEffect is for 'Side Effects'—things that happen outside the React render cycle, like fetching data, subscriptions, or manually changing the DOM." },
      { order_index: 1, image_url: "https://ihatetomatoes.net/wp-content/uploads/2020/05/02-react-hook-useEffect.png", content_text: "The Dependency Array [] is key. No array = runs every render (dangerous!). Empty array [] = runs once on mount. [prop] = runs whenever 'prop' changes." }
    ],
    questions: [
      { question_text: "When does useEffect(() => {}, []) run?", options: ["Every render", "Only on Mount", "On Unmount", "Never"], correct_answer_index: 1 },
      { question_text: "What happens if you omit the dependency array?", options: ["It runs once", "It crashes", "It runs every render", "It never runs"], correct_answer_index: 2 }
    ]
  },
  {
    title: "CI/CD Pipelines",
    category: "DevOps",
    cards: [
      { order_index: 0, image_url: "https://testrigor.com/wp-content/uploads/2023/12/CICD-Tools.png", content_text: "CI (Continuous Integration): Developers merge code changes into a central repo frequently. Automated tests run to catch bugs early." },
      { order_index: 1, image_url: null, content_text: "CD (Continuous Deployment): Code changes are automatically built, tested, and prepared for a release to production. It removes manual releases." }
    ],
    questions: [
      { question_text: "What does CI stand for?", options: ["Code Integration", "Continuous Integration", "Cloud Integration", "Central Intelligence"], correct_answer_index: 1 },
      { question_text: "The main benefit of CI/CD is...", options: ["Slower releases", "Automation & Speed", "Manual Testing", "More bugs"], correct_answer_index: 1 }
    ]
  }
];
// ==========================================
// 3. THE UPLOAD LOGIC
// ==========================================
async function uploadBatch() {
  console.log(`📦 Starting Complete Batch Upload...`);

  for (const module of BATCH_DATA) {
    console.log(`\n🔹 Processing: ${module.title} [${module.category}]`);

    // 1. CHECK DUPLICATES
    const { data: existing } = await supabase
      .from('modules')
      .select('id')
      .eq('title', module.title)
      .single();

    if (existing) {
      console.log(`   ⚠️ Skipped: Module already exists.`);
      continue;
    }

    // 2. INSERT MODULE
    const { data: moduleData, error: moduleError } = await supabase
      .from('modules')
      .insert({ title: module.title, category: module.category })
      .select()
      .single();

    if (moduleError) {
      console.error(`   ❌ Error creating module: ${moduleError.message}`);
      continue;
    }

    // 3. INSERT CARDS
    if (module.cards && module.cards.length > 0) {
      const formattedCards = module.cards.map(card => ({
        module_id: moduleData.id,
        content_text: card.content_text,
        order_index: card.order_index,
        image_url: card.image_url
      }));

      const { error: cardsError } = await supabase.from('cards').insert(formattedCards);
      if (cardsError) console.error(`   ❌ Card Error: ${cardsError.message}`);
    }

    // 4. INSERT QUESTIONS (NEW)
    if (module.questions && module.questions.length > 0) {
      const formattedQuestions = module.questions.map(q => ({
        module_id: moduleData.id,
        question_text: q.question_text,
        options: q.options,
        correct_answer_index: q.correct_answer_index
      }));

      const { error: qError } = await supabase.from('questions').insert(formattedQuestions);
      if (qError) console.error(`   ❌ Question Error: ${qError.message}`);
      else console.log(`   ✅ Success! Added Module, Cards, and Quiz.`);
    } else {
      console.log(`   ✅ Success! Added Module and Cards (No Quiz).`);
    }
  }
  
  console.log(`\n🎉 Upload Process Finished.`);
}

uploadBatch();