import { type NextRequest, NextResponse } from "next/server"

interface FAQItem {
  id: string
  question: string
  answer: string
  category: string
  popularity: number
}

export async function GET(request: NextRequest) {
  try {
    const faqs: FAQItem[] = [
      {
        id: "1",
        question: "What is your return policy?",
        answer:
          "We offer a 30-day return policy for all items in original condition. Returns are free and easy through our online portal.",
        category: "Returns",
        popularity: 95,
      },
      {
        id: "2",
        question: "How long does shipping take?",
        answer:
          "Standard shipping takes 3-5 business days, while express shipping arrives in 1-2 business days. Same-day delivery is available in select areas.",
        category: "Shipping",
        popularity: 88,
      },
      {
        id: "3",
        question: "Do you offer international shipping?",
        answer:
          "Yes, we ship to over 50 countries worldwide. International shipping times vary by destination, typically 7-14 business days.",
        category: "Shipping",
        popularity: 72,
      },
      {
        id: "4",
        question: "How can I track my order?",
        answer:
          "Once your order ships, you'll receive a tracking number via email. You can also track orders in your account dashboard or through our mobile app.",
        category: "Orders",
        popularity: 91,
      },
      {
        id: "5",
        question: "What payment methods do you accept?",
        answer:
          "We accept all major credit cards, PayPal, Apple Pay, Google Pay, and buy-now-pay-later options like Klarna and Afterpay.",
        category: "Payment",
        popularity: 67,
      },
    ]

    return NextResponse.json({ faqs })
  } catch (error) {
    console.error("[FAQ API] Error:", error)
    return NextResponse.json({ error: "Failed to generate FAQs" }, { status: 500 })
  }
}
