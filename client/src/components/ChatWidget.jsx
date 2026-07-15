import { useState, useRef, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { api } from '../lib/api';

function nowLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatNpr(amount) {
  return `रू ${Math.round(amount).toLocaleString('en-IN')}`;
}

const STATUS_LABELS = {
  placed: 'Order placed',
  processing: "We're processing it",
  shipped: 'Shipped — on its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const ONGOING_STATUSES = ['placed', 'processing', 'shipped'];

// Matches order codes like NN-260710-AB12C, anywhere in a message —
// lets people paste a code without having to be in the "ask for code" step.
const ORDER_CODE_REGEX = /\bNN-\d{6}-[A-Z0-9]{5}\b/i;

function extractOrderCode(text) {
  const match = text.match(ORDER_CODE_REGEX);
  return match ? match[0].toUpperCase() : null;
}

// Small keyword -> answer table for common questions typed outside the
// scripted flow. Checked first because it's instant (no network round trip)
// and keeps answers consistent for the handful of things people ask most.
// Anything it doesn't recognize falls through to the AI assistant.
const FAQ = [
  { keywords: ['delivery time', 'how long', 'shipping time', 'kati din', 'kaha samma', 'deliver'], answer: 'We deliver across Nepal, usually within 2-5 business days depending on your location. Inside Kathmandu Valley it is often a bit faster.' },
  { keywords: ['payment', 'cod', 'cash on delivery', 'pay', 'paisa', 'tirne'], answer: 'We accept Cash on Delivery (COD) as well as online payment at checkout.' },
  { keywords: ['return', 'exchange', 'refund', 'firta', 'fers'], answer: 'You can return or exchange unused items within 7 days of delivery. Just message us with your order code when you are ready.' },
  { keywords: ['warranty', 'guarantee', 'garanti'], answer: 'Our frames come with a 1-year warranty against manufacturing defects.' },
  { keywords: ['price', 'cost', 'kati ho', 'kati parxa', 'kati parcha'], answer: 'Prices vary by frame. You can check the exact price on each product page, or tell me which one you are looking at and I can point you to it.' },
  { keywords: ['hour', 'open', 'timing', 'kati baje'], answer: 'Our team typically replies within a few minutes during the day. For anything urgent, calling or WhatsApp usually gets the fastest response.' },
];

function matchFaq(text) {
  const lower = text.toLowerCase();
  const hit = FAQ.find(entry => entry.keywords.some(k => lower.includes(k)));
  return hit ? hit.answer : null;
}

const YES_WORDS = ['yes', 'y', 'yeah', 'yep', 'yup', 'sure', 'ok', 'okay', 'hajur', 'xa', 'cha'];
const NO_WORDS = ['no', 'n', 'nope', 'nah', 'haina', 'chaina'];

function parseYesNo(text) {
  const lower = text.trim().toLowerCase();
  if (YES_WORDS.includes(lower)) return 'Yes';
  if (NO_WORDS.includes(lower)) return 'No';
  return null;
}

// Lets people type their menu choice instead of tapping a button —
// e.g. "track order" or "i have a question".
function parseMenuChoice(text) {
  const lower = text.trim().toLowerCase();
  if (/track|order|status|kaha|kati din|parcel/.test(lower)) return MENU_TRACK_ORDER;
  if (/question|ask|sodhne|prashna|sodhna|help/.test(lower)) return MENU_ASK_QUESTION;
  return null;
}

async function lookupOrderByCode(code) {
  // Reuses the same tracking endpoint used for logged-in customers (which
  // takes a phone number) — most order-tracking APIs accept either a phone
  // or an order code on the same route. If your backend exposes a separate
  // route for code lookups (e.g. /orders/code/:code), swap the path below.
  const result = await api.get(`/orders/track/${encodeURIComponent(code)}`);
  return Array.isArray(result) ? result[0] : result;
}

// Asks our backend to generate a natural-language reply via the AI model,
// instead of the old canned "I'm not sure, call us" fallback. The backend
// route (see server-side notes) is responsible for actually calling the
// Anthropic API — the API key must never live in frontend code.
// `history` is a short rolling window of the conversation so the AI has
// context, not the full transcript (keeps requests small and fast).
async function getAiReply({ message, history, customerName }) {
  const result = await api.post('/chat/ai', {
    message,
    customerName: customerName || null,
    history,
  });
  const reply = (result && (result.reply || result.text)) || '';
  return reply.trim();
}

function RobotIcon({ size = 13, id = 'a' }) {
  const gradId = `ny-bot-grad-${id}`;
  const eyeId = `ny-bot-eye-${id}`;
  const shadeId = `ny-bot-shade-${id}`;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 48 68" fill="none">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E4DDD1" />
        </linearGradient>
        <linearGradient id={shadeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1EBE0" />
          <stop offset="100%" stopColor="#D6CCB8" />
        </linearGradient>
        <radialGradient id={eyeId} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FFE8B8" />
          <stop offset="100%" stopColor="#B8863B" />
        </radialGradient>
      </defs>

      <line x1="24" y1="2" x2="24" y2="7" stroke="#C9BFAE" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="2" r="2.2" fill="#F4C15C" />

      <rect x="10" y="6" width="28" height="22" rx="11" fill={`url(#${gradId})`} stroke="#C9BFAE" strokeWidth="1" />
      <rect x="13.5" y="12" width="21" height="12" rx="6" fill="#2A2420" />
      <circle cx="19.5" cy="18" r="3" fill={`url(#${eyeId})`} />
      <circle cx="28.5" cy="18" r="3" fill={`url(#${eyeId})`} />
      <circle cx="9" cy="17" r="2.6" fill="#D6CCB8" stroke="#C9BFAE" strokeWidth="0.6" />
      <circle cx="39" cy="17" r="2.6" fill="#D6CCB8" stroke="#C9BFAE" strokeWidth="0.6" />

      <rect x="21" y="27" width="6" height="4" fill="#C9BFAE" />

      <rect x="11" y="31" width="26" height="22" rx="9" fill={`url(#${gradId})`} stroke="#C9BFAE" strokeWidth="1" />
      <circle cx="24" cy="41" r="4" fill="none" stroke="#B8863B" strokeWidth="1.6" />
      <circle cx="24" cy="41" r="1.4" fill="#F4C15C" />
      <rect x="16" y="48" width="16" height="2.2" rx="1.1" fill={`url(#${shadeId})`} />

      <rect x="3" y="33" width="7" height="15" rx="3.5" fill={`url(#${shadeId})`} stroke="#C9BFAE" strokeWidth="0.6" />
      <circle cx="6.5" cy="50" r="3.6" fill={`url(#${gradId})`} stroke="#C9BFAE" strokeWidth="0.6" />
      <rect x="38" y="33" width="7" height="15" rx="3.5" fill={`url(#${shadeId})`} stroke="#C9BFAE" strokeWidth="0.6" />
      <circle cx="41.5" cy="50" r="3.6" fill={`url(#${gradId})`} stroke="#C9BFAE" strokeWidth="0.6" />

      <rect x="15" y="53" width="7.5" height="12" rx="3" fill={`url(#${shadeId})`} stroke="#C9BFAE" strokeWidth="0.6" />
      <rect x="25.5" y="53" width="7.5" height="12" rx="3" fill={`url(#${shadeId})`} stroke="#C9BFAE" strokeWidth="0.6" />
      <rect x="12" y="63" width="12" height="4" rx="2" fill={`url(#${gradId})`} stroke="#C9BFAE" strokeWidth="0.6" />
      <rect x="24" y="63" width="12" height="4" rx="2" fill={`url(#${gradId})`} stroke="#C9BFAE" strokeWidth="0.6" />
    </svg>
  );
}

const STEPS = {
  INIT: 'INIT',
  ASK_NAME: 'ASK_NAME',
  MENU: 'MENU',
  ASK_ORDER_CODE: 'ASK_ORDER_CODE',
  ASK_WHICH_ORDER: 'ASK_WHICH_ORDER',
  ASK_CLOSE: 'ASK_CLOSE',
  FREE: 'FREE',
  CLOSED: 'CLOSED',
};

const MENU_TRACK_ORDER = 'Track my order';
const MENU_ASK_QUESTION = 'Ask a question';
const MENU_CHOICES = [MENU_TRACK_ORDER, MENU_ASK_QUESTION];

// How many past turns to send to the AI as context. Kept small on purpose —
// enough for the reply to feel coherent, not so much that every message
// balloons the request.
const AI_HISTORY_TURNS = 6;

export default function ChatWidget() {
  const { settings } = useSettings();
  const { customer, isLoggedIn } = useCustomerAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState(STEPS.INIT);
  const [userName, setUserName] = useState('');
  const [ongoingOrders, setOngoingOrders] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const hasOpenedRef = useRef(false);

  const contactNumber = settings?.socialWhatsapp || settings?.storePhone || '';
  const waLink = contactNumber ? `https://wa.me/${contactNumber.replace(/[^0-9]/g, '')}` : null;
  const telLink = contactNumber ? `tel:${contactNumber.replace(/[^0-9+]/g, '')}` : null;

  const fallbackMessage = () =>
    contactNumber
      ? `I'm not entirely sure about that — for a quick answer, please call or WhatsApp us at ${contactNumber}.`
      : "I'm not entirely sure about that one. Let me know if there's anything else I can help with!";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [open]);

  const pushBot = (text, extra = {}) => {
    setMessages(m => [...m, { id: `b${Date.now()}_${Math.random()}`, from: 'bot', text, time: nowLabel(), ...extra }]);
  };

  const pushUser = (text) => {
    setMessages(m => [...m, { id: `u${Date.now()}_${Math.random()}`, from: 'user', text, time: nowLabel() }]);
  };

  const withTyping = async (fn) => {
    setTyping(true);
    await new Promise(r => setTimeout(r, 700 + Math.random() * 500));
    await fn();
    setTyping(false);
    if (!open) setUnread(u => u + 1);
  };

  const askIfDone = async () => {
    await withTyping(() => {
      pushBot('Would you like to close this chat?', { choices: ['Yes', 'No'] });
      setStep(STEPS.ASK_CLOSE);
    });
  };

  // Looks an order up by code and posts the result (or a friendly miss message).
  // Shared by the scripted "share your code" step AND by free-typed messages
  // that happen to contain a code, so people aren't forced through the flow.
  const reportOrderByCode = async (code) => {
    await withTyping(async () => {
      try {
        const order = await lookupOrderByCode(code);
        if (order) {
          const label = STATUS_LABELS[order.orderStatus] || order.orderStatus;
          pushBot(`Order ${order.orderCode || code}: ${label}. Total ${formatNpr(order.totalNpr)}.`);
        } else {
          pushBot(`I couldn't find an order with code ${code}. Please double-check it, or reach out to us directly.`);
        }
      } catch {
        pushBot(`I couldn't find an order with code ${code}. Please double-check it, or reach out to us directly.`);
      }
    });
    await askIfDone();
  };

  // Posts a single order's status, then asks if the person is done.
  // Shared by the single-ongoing-order case and the "pick which order" case.
  const showOrderDetails = async (order) => {
    await withTyping(() => {
      const label = STATUS_LABELS[order.orderStatus] || order.orderStatus;
      pushBot(`Order ${order.orderCode}: ${label}. Total ${formatNpr(order.totalNpr)}.`);
    });
    await askIfDone();
  };

  // Pulls ongoing orders for the logged-in customer. Returns them rather than
  // pushing any messages itself, so callers decide how to react to the result.
  const fetchOngoingOrders = async () => {
    try {
      const orders = await api.get(`/orders/track/${encodeURIComponent(customer.phone)}`);
      const ongoing = (orders || []).filter(o => ONGOING_STATUSES.includes(o.orderStatus));
      setOngoingOrders(ongoing);
      return { ongoing, failed: false };
    } catch {
      return { ongoing: [], failed: true };
    }
  };

  // Handles the "Track my order" menu choice: for logged-in customers, looks
  // up ongoing orders and either shows the one order directly, lets them pick
  // between several, or says there's nothing ongoing. For guests, asks for
  // an order code instead since we have no phone number to look up.
  const handleTrackOrder = async () => {
    if (isLoggedIn && customer) {
      const { ongoing, failed } = await fetchOngoingOrders();
      if (failed) {
        await withTyping(() => {
          pushBot("I'm having trouble pulling up your orders right now. Please try again shortly, or reach out to us directly.");
        });
        await askIfDone();
      } else if (ongoing.length === 0) {
        await withTyping(() => {
          pushBot("You don't have any ongoing orders right now.");
        });
        await askIfDone();
      } else if (ongoing.length === 1) {
        await showOrderDetails(ongoing[0]);
      } else {
        await withTyping(() => {
          pushBot('You have a few ongoing orders — which one would you like to check?', {
            choices: ongoing.map(o => o.orderCode),
          });
          setStep(STEPS.ASK_WHICH_ORDER);
        });
      }
    } else {
      await withTyping(() => {
        pushBot('Sure — could you share your order code? It looks like NN-260710-AB12C.');
        setStep(STEPS.ASK_ORDER_CODE);
      });
    }
  };

  const handleMenuChoice = async (value) => {
    if (value === MENU_TRACK_ORDER) {
      await handleTrackOrder();
    } else if (value === MENU_ASK_QUESTION) {
      await withTyping(() => {
        pushBot('Of course! Go ahead and type your question below.');
        setStep(STEPS.FREE);
      });
    }
  };

  const respondClose = async (yes) => {
    if (yes) {
      await withTyping(() => {
        pushBot(`Have a good day${userName ? `, ${userName}` : ''}! 😊`);
        setStep(STEPS.CLOSED);
      });
      setTimeout(() => setOpen(false), 1400);
    } else {
      await withTyping(() => {
        pushBot('How else can I help you?', { choices: MENU_CHOICES });
        setStep(STEPS.MENU);
      });
    }
  };

  // Starts (or restarts) a conversation from scratch: a warm named greeting,
  // then the menu (Track my order / Ask a question). Nothing is fetched or
  // dumped until the person actually chooses "Track my order". Called on
  // first mount, and again every time the widget is reopened after being
  // closed, so each visit is its own fresh session.
  const startSession = async () => {
    setMessages([]);
    setOngoingOrders([]);
    setStep(STEPS.INIT);

    if (isLoggedIn && customer) {
      const firstName = (customer.name || '').split(' ')[0];
      setUserName(firstName);

      await withTyping(() => {
        pushBot(`Hi ${firstName}! 👋 Welcome back to Nayra Nepal.`);
      });
      await withTyping(() => {
        pushBot('How can I help you today?', { choices: MENU_CHOICES });
        setStep(STEPS.MENU);
      });
    } else {
      setUserName('');
      await withTyping(() => {
        pushBot("Hi there! 👋 Welcome to Nayra Nepal. What's your name?");
        setStep(STEPS.ASK_NAME);
      });
    }
  };

  // Proactive greeting as soon as the widget mounts, regardless of open state.
  useEffect(() => {
    startSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Every time the widget is reopened after having been opened before, treat
  // it as a brand new session and restart the conversation from scratch.
  useEffect(() => {
    if (open) {
      if (hasOpenedRef.current) {
        startSession();
      }
      hasOpenedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleChoice = async (value) => {
    pushUser(value);
    setMessages(m => m.map(msg => (msg.choices ? { ...msg, choices: null } : msg)));

    if (step === STEPS.MENU) {
      await handleMenuChoice(value);
    } else if (step === STEPS.ASK_WHICH_ORDER) {
      const order = ongoingOrders.find(o => o.orderCode === value);
      if (order) {
        await showOrderDetails(order);
      } else {
        await withTyping(() => pushBot("Sorry, I couldn't find that one — let's try again."));
        await askIfDone();
      }
    } else if (step === STEPS.ASK_CLOSE) {
      await respondClose(value === 'Yes');
    }
  };

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || step === STEPS.CLOSED || typing) return;
    pushUser(text);
    setInput('');

    if (step === STEPS.ASK_NAME) {
      const name = text.split(' ')[0];
      setUserName(name);
      await withTyping(() => {
        pushBot(`Nice to meet you, ${name}! How can I help you today?`, { choices: MENU_CHOICES });
        setStep(STEPS.MENU);
      });
      return;
    }

    // An order code can be dropped in at any point in the conversation, not
    // just when we've explicitly asked for one — people paste it as soon as
    // they open the chat.
    const maybeCode = extractOrderCode(text);
    if (maybeCode) {
      await reportOrderByCode(maybeCode);
      return;
    }

    if (step === STEPS.ASK_ORDER_CODE) {
      await withTyping(() => {
        pushBot("That doesn't look like a valid order code — it should look like NN-260710-AB12C. Could you double-check and try again?");
      });
      return;
    }

    if (step === STEPS.MENU) {
      const choice = parseMenuChoice(text);
      if (choice) {
        await handleMenuChoice(choice);
      } else {
        await withTyping(() => {
          pushBot('You can tap one of the options above, or just tell me — would you like to track an order, or ask a question?');
        });
      }
      return;
    }

    if (step === STEPS.ASK_WHICH_ORDER) {
      const match = ongoingOrders.find(o => o.orderCode.toLowerCase() === text.toLowerCase());
      if (match) {
        await showOrderDetails(match);
      } else {
        await withTyping(() => {
          pushBot('Please tap one of the order codes above, or type it exactly as shown.');
        });
      }
      return;
    }

    if (step === STEPS.ASK_CLOSE) {
      const yn = parseYesNo(text);
      if (yn) {
        await respondClose(yn === 'Yes');
      } else {
        await withTyping(() => {
          pushBot('Just let me know yes or no — would you like to close this chat?');
        });
      }
      return;
    }

    // Free-form chat: try the instant FAQ table first, then hand off to the
    // AI assistant for anything it doesn't recognize — this is the "Daraz
    // style" behaviour, an actual model composing the reply instead of a
    // fixed canned line.
    const faqAnswer = matchFaq(text);
    if (faqAnswer) {
      await withTyping(() => pushBot(faqAnswer));
      await askIfDone();
      return;
    }

    await withTyping(async () => {
      try {
        const history = messages
          .slice(-AI_HISTORY_TURNS)
          .map(m => ({ role: m.from === 'user' ? 'user' : 'assistant', content: m.text }));
        const reply = await getAiReply({ message: text, history, customerName: userName });
        pushBot(reply || fallbackMessage());
      } catch {
        pushBot(fallbackMessage());
      }
    });
    await askIfDone();
  };

  return (
    <div style={styles.root}>
      {open && (
        <div style={styles.panel} role="dialog" aria-label="Chat with us">
          <div style={styles.header}>
            <div style={styles.headerAvatar}>
              <RobotIcon size={20} id="header" />
            </div>
            <div style={styles.headerText}>
              <span style={styles.headerName}>Nayra Nepal</span>
              <span style={styles.headerStatus}>
                <span style={styles.headerDot} />
                Typically replies in a few minutes
              </span>
            </div>
            <button type="button" onClick={() => setOpen(false)} style={styles.closeBtn} aria-label="Close chat">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>

          <div ref={scrollRef} style={styles.body}>
            {messages.map((m, i) => {
              const prevSameSender = i > 0 && messages[i - 1].from === m.from;
              return (
                <div key={m.id}>
                  <div style={{ ...styles.row, justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start', marginTop: prevSameSender ? 4 : 14 }}>
                    {m.from === 'bot' && !prevSameSender && (
                      <div style={styles.avatarSmall}>
                        <RobotIcon size={13} id={m.id} />
                      </div>
                    )}
                    {m.from === 'bot' && prevSameSender && <div style={styles.avatarSpacer} />}
                    <div style={{ ...styles.bubble, ...(m.from === 'user' ? styles.bubbleUser : styles.bubbleBot) }}>
                      {m.text}
                      {m.from === 'bot' && contactNumber && /call or WhatsApp/.test(m.text) && (
                        <div style={styles.contactLinks}>
                          {telLink && <a href={telLink} style={styles.contactChip}>📞 Call</a>}
                          {waLink && <a href={waLink} target="_blank" rel="noopener noreferrer" style={styles.contactChip}>💬 WhatsApp</a>}
                        </div>
                      )}
                    </div>
                  </div>

                  {m.choices && (
                    <div style={{ ...styles.choiceRow, justifyContent: 'flex-start' }}>
                      <div style={styles.avatarSpacer} />
                      {m.choices.map(c => (
                        <button key={c} type="button" onClick={() => handleChoice(c)} style={styles.choiceBtn}>
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {typing && (
              <div style={{ ...styles.row, justifyContent: 'flex-start', marginTop: 14 }}>
                <div style={styles.avatarSmall}>
                  <RobotIcon size={13} id="typing" />
                </div>
                <div style={{ ...styles.bubble, ...styles.bubbleBot, ...styles.typingBubble }}>
                  <span style={{ ...styles.typingDot, animationDelay: '0s' }} />
                  <span style={{ ...styles.typingDot, animationDelay: '0.15s' }} />
                  <span style={{ ...styles.typingDot, animationDelay: '0.3s' }} />
                </div>
              </div>
            )}
          </div>

          <form onSubmit={send} style={styles.inputBar}>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={step === STEPS.CLOSED ? 'Chat ended' : typing ? 'Nayra is typing…' : 'Type a message…'}
              disabled={step === STEPS.CLOSED || typing}
              style={styles.input}
            />
            <button type="submit" disabled={!input.trim() || step === STEPS.CLOSED || typing} style={{ ...styles.sendBtn, opacity: input.trim() && step !== STEPS.CLOSED && !typing ? 1 : 0.4 }} aria-label="Send message">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={styles.fab}
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFCF6" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <RobotIcon size={34} id="fab" />
        )}
        {!open && unread > 0 && <span style={styles.badge}>{unread}</span>}
      </button>

      <style>{`
        @keyframes ny-chat-in {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ny-typing-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  root: { position: 'fixed', right: 24, bottom: 24, zIndex: 1000, fontFamily: 'inherit' },
  fab: {
    position: 'relative',
    width: 64, height: 64, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'linear-gradient(155deg, var(--accent), #8A5F24)',
    boxShadow: '0 10px 24px rgba(138,95,36,0.35), 0 2px 6px rgba(0,0,0,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'transform 0.18s ease, box-shadow 0.18s ease',
  },
  badge: {
    position: 'absolute', top: -2, right: -2, minWidth: 20, height: 20, borderRadius: 10,
    background: '#C24B3F', color: '#FFFCF6', fontSize: '0.72rem', fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px',
    border: '2px solid #FFFCF6',
  },
  panel: {
    position: 'absolute', right: 0, bottom: 72,
    width: 340, maxWidth: 'calc(100vw - 32px)', height: 460, maxHeight: 'calc(100vh - 140px)',
    background: '#FFFCF6', borderRadius: 20, overflow: 'hidden',
    boxShadow: '0 24px 60px rgba(36,30,24,0.22), 0 4px 16px rgba(36,30,24,0.1)',
    border: '1px solid #ECE4D6',
    display: 'flex', flexDirection: 'column',
    animation: 'ny-chat-in 0.22s ease',
    transformOrigin: 'bottom right',
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
    background: 'linear-gradient(155deg, var(--accent), #8A5F24)', flexShrink: 0,
  },
  headerAvatar: {
    width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,252,246,0.18)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    border: '1px solid rgba(255,252,246,0.3)',
  },
  headerText: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  headerName: { color: '#FFFCF6', fontWeight: 700, fontSize: '0.92rem' },
  headerStatus: { color: 'rgba(255,252,246,0.85)', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 5 },
  headerDot: { width: 6, height: 6, borderRadius: '50%', background: '#6FCF7C', flexShrink: 0 },
  closeBtn: {
    marginLeft: 'auto', background: 'rgba(255,252,246,0.15)', border: 'none', borderRadius: '50%',
    width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#FFFCF6', cursor: 'pointer', flexShrink: 0,
  },
  body: { flex: 1, overflowY: 'auto', padding: '16px 14px', display: 'flex', flexDirection: 'column' },
  row: { display: 'flex', alignItems: 'flex-end', gap: 8 },
  avatarSmall: {
    width: 24, height: 24, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 2,
  },
  avatarSpacer: { width: 24, flexShrink: 0 },
  bubble: {
    maxWidth: '78%', padding: '9px 13px', borderRadius: 16, fontSize: '0.87rem', lineHeight: 1.5,
    wordBreak: 'break-word',
  },
  bubbleBot: {
    background: '#FFFFFF', color: '#241E18', border: '1px solid #ECE4D6',
    borderBottomLeftRadius: 4,
  },
  bubbleUser: {
    background: 'var(--accent)', color: '#FFFCF6',
    borderBottomRightRadius: 4,
  },
  typingBubble: { display: 'flex', gap: 4, padding: '12px 14px', alignItems: 'center' },
  typingDot: {
    width: 6, height: 6, borderRadius: '50%', background: '#B7ADA0',
    display: 'inline-block', animation: 'ny-typing-bounce 1.1s ease-in-out infinite',
  },
  choiceRow: { display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  choiceBtn: {
    border: '1px solid var(--accent)', color: 'var(--accent)', background: '#FFFCF6',
    borderRadius: 16, padding: '6px 14px', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
  },
  contactLinks: { display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  contactChip: {
    background: 'var(--accent)', color: '#FFFCF6', borderRadius: 14, padding: '5px 12px',
    fontSize: '0.78rem', fontWeight: 600, textDecoration: 'none',
  },
  inputBar: {
    display: 'flex', gap: 8, alignItems: 'center', padding: '12px 14px',
    borderTop: '1px solid #ECE4D6', background: '#FFFFFF', flexShrink: 0,
  },
  input: {
    flex: 1, border: '1px solid #ECE4D6', borderRadius: 22, padding: '9px 15px',
    fontSize: '0.86rem', background: '#FFFCF6', color: '#241E18', outline: 'none',
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'var(--accent)', color: '#FFFCF6', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
};