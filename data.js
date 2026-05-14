// ══════════════════════════════════════════════════════════════════
//  ComplaintAI — Sample Data
//  Used to seed the dashboard on first load (when localStorage is empty)
// ══════════════════════════════════════════════════════════════════

const SAMPLE_COMPLAINTS = [
  {
    name: "Marcus Lee",
    email: "marcus@email.com",
    description: "I was charged twice for the same subscription last month. I need an immediate refund or I will dispute the charge with my bank. This is completely unacceptable and amounts to fraud!",
    extraStatus: null
  },
  {
    name: "Priya Sharma",
    email: "priya@email.com",
    description: "My account dashboard has crashed and I cannot log in. All my project data might be lost. I urgently need access restored as my team is blocked.",
    extraStatus: null
  },
  {
    name: "Tom Williams",
    email: "tom@email.com",
    description: "My delivery is 10 days late and no one from support has responded to my 3 emails. The package tracking shows it's still at the warehouse.",
    extraStatus: "In Progress"
  },
  {
    name: "Sarah Johnson",
    email: "sarah@email.com",
    description: "The product I received has a broken screen protector and the box was damaged. I'd like a replacement sent out.",
    extraStatus: null
  },
  {
    name: "Carlos Mendez",
    email: "carlos@email.com",
    description: "I have a general question about how to update my billing address in the account settings. The help docs are unclear.",
    extraStatus: "Resolved"
  }
];
