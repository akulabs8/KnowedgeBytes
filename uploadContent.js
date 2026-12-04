// uploadContent.js
// Run this with: node uploadContent.js

const { createClient } = require('@supabase/supabase-js');

// 1. SETUP YOUR KEYS HERE (Copy from supabaseConfig.js)
const SUPABASE_URL = 'https://giwzmlqhephfwkzgvyvt.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdpd3ptbHFoZXBoZndremd2eXZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzMTI5NjcsImV4cCI6MjA3OTg4ODk2N30.FIFf4mJhunLTEoeE3L_39faGV3Nxu77Ymnu0cALSQp0';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 2. NEW MODULE: System Design (HLD)
const NEW_MODULE = {
  "title": "System Design: Load Balancers",
  "category": "Tech",
  "cards": [
    { 
      "order_index": 0, 
      "image_url": "https://www.motadata.com/wp-content/uploads/2024/04/Blog-Inner-Key-Benefits-of-Using-a-Load-Balancer.png",
      "content_text": "A Load Balancer sits between the user and your servers. It acts like a 'traffic cop', routing client requests across all servers so no single server is overwhelmed." 
    },
    { 
      "order_index": 1, 
      "image_url": "https://media.geeksforgeeks.org/wp-content/uploads/20250807125750415263/LoadBalancer.webp", 
      "content_text": "" 
      // ^ EMPTY TEXT triggers "Full Image Mode" for this diagram
    },
    { 
      "order_index": 2, 
      "image_url": null,
      "content_text": "By distributing the load, we ensure high availability. If one server crashes, the load balancer stops sending traffic to it and redirects users to the remaining healthy servers." 
    }
  ]
};

async function upload() {
  console.log(`🚀 Uploading: ${NEW_MODULE.title}...`);

  const { data: moduleData, error: moduleError } = await supabase
    .from('modules')
    .insert({ title: NEW_MODULE.title, category: NEW_MODULE.category })
    .select()
    .single();

  if (moduleError) return console.error(moduleError);

  const formattedCards = NEW_MODULE.cards.map(card => ({
    module_id: moduleData.id,
    content_text: card.content_text, // Can be empty string now
    order_index: card.order_index,
    image_url: card.image_url
  }));

  const { error: cardsError } = await supabase.from('cards').insert(formattedCards);

  if (cardsError) console.error(cardsError);
  else console.log("✅ Uploaded! Card 2 should be Image-Only.");
}

upload();