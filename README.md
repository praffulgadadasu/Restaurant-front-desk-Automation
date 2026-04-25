<div align="center">
  <img src="public/hero.png" alt="Restaurant AI Web Hero" width="100%" />

  # 🍽️ The Golden Saffron - AI Web Concierge

  *A premium, high-performance web platform featuring a fully integrated voice AI concierge capable of taking reservations in real-time.*
</div>

## 📌 Overview

**The Golden Saffron** is an interactive web experience built for a luxurious Indian restaurant. Rather than navigating through traditional booking forms, guests can speak directly to our integrated ElevenLabs Voice AI concierge. 

The AI intelligently handles the entire reservation flow—asking for party sizes, dates, times, and phone numbers—before syncing the confirmed booking directly to a Supabase backend.

## 🏗 Architecture

```mermaid
graph LR
    A[Next.js Web Client] <-->|WebRTC| B(ElevenLabs Conversational AI)
    B -->|Function Call| C[Make Reservation Tool]
    C -->|API Request| D[(Supabase Database)]
    D -->|Real-time Sync| E[Admin Dashboard]
```

## ✨ Key Features
- **Voice-Native Booking**: Guests use their microphone to book a table naturally.
- **Strict Hallucination Guards**: The AI is programmed to mandate a strict 5-detail confirmation loop, ensuring zero made-up data.
- **Premium UI/UX**: Designed with vibrant colors, elegant typography, and modern responsive layouts.
- **Real-Time Admin Dashboard**: Staff can view, edit, and manage bookings live.

## 🛠 Setup & Installation

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Environment Variables**:
   Copy `.env.example` to `.env.local` and add your Supabase and ElevenLabs keys.
   ```bash
   cp .env.example .env.local
   ```
3. **Run the Development Server**:
   ```bash
   npm run dev
   ```
4. **Visit**: Open `http://localhost:3000` to interact with the AI.

## 💡 Example Output

**Booking Flow via AI:**
1. AI: "Welcome to The Golden Saffron, how can I help you?"
2. User: "I'd like to book a table."
3. AI: "I'd be happy to assist. For what date and time?"
...
*Once all details are gathered, the booking instantly appears in the Supabase Admin View!*

---

<div align="center">
  <i>Built with ❤️ by Prafful, with some assistance from Antigravity.</i>
</div>
