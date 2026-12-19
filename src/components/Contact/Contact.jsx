import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SectionHeading from "../SectionHeading";
import "./Contact.css";
import Orb from "../orb";
import notificationAvatar from "../../assets/work_logo/iii.jpg";

// Creative notification messages
const NOTIFICATION_MESSAGES = [
  "A meaningful conversation starts with a single message, why not now?.",
  "If you’re here, you already know I can help. Let’s build something exceptional.",
  "Opportunities don’t wait. Neither should your message.",
  "Don't overthink. Just say hi.",
  "If you're still reading, we might already vibe.",
  "Your future collaborator is waiting.👋",
  "The best conversations start with a simple hello.",
  "Great projects begin with great communication. Start yours today.",
  "The right collaboration can change everything. Let’s explore yours",
  "Don’t let a good decision stay undecided. Send the message.",
  "Your project + my expertise = something worth building. Let’s talk.",
  "Big things start with small actions. This message could be one.",
  "You’re closer to the solution than you think. Just message me."
];

// Creative Toast Notification Component
const CreativeToast = ({ message, onClose, isVisible, position }) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClose();
    }
  };

  // Position styles based on random position
  const getPositionStyles = () => {
    switch (position) {
      case 'bottom-right':
        return 'bottom-6 right-6';
      case 'bottom-left':
        return 'bottom-6 left-6';
      case 'top-right':
        return 'top-[calc(var(--nav-height)+16px)] right-6';
      case 'top-left':
        return 'top-[calc(var(--nav-height)+16px)] left-6';
      case 'bottom-center':
        return 'bottom-6 left-1/2 -translate-x-1/2';
      case 'top-center':
        return 'top-[calc(var(--nav-height)+16px)] left-1/2 -translate-x-1/2';
      default:
        return 'bottom-6 right-6';
    }
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      aria-atomic="true"
      className={`panel shadow-xl fixed ${getPositionStyles()} z-[9999] max-w-[calc(100vw-3rem)] sm:max-w-xs w-full transform transition-all duration-500 ease-in-out ${
        isVisible 
          ? 'translate-y-0 opacity-100' 
          : 'translate-y-8 opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isVisible}
      inert={!isVisible}
    >
      <div className="flex items-center gap-3 p-4">
        <div 
          className="flex-shrink-0 rounded-full overflow-hidden"
          style={{
            width: '40px',
            height: '40px',
            minWidth: '40px',
            minHeight: '40px',
            boxShadow: '0 0 0 2px rgba(156, 67, 254, 0.5)',
          }}
        >
          <img 
            src={notificationAvatar} 
            alt="Avatar" 
            style={{
              width: '40px',
              height: '40px',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white/90 font-medium leading-relaxed">
            {message}
          </p>
        </div>
        <button
          onClick={onClose}
          onKeyDown={handleKeyDown}
          aria-label="Close notification"
          className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white/50 hover:text-white/90 hover:bg-white/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 1L11 11M1 11L11 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

    </div>
  );
};

// Keep one timer for the page and stop prompting once the visitor engages.
const useCreativeNotifications = () => {
  const [notification, setNotification] = useState(null);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const messages = [...NOTIFICATION_MESSAGES];
    const positions = ["bottom-right", "bottom-left", "top-right", "top-left", "bottom-center", "top-center"];
    let timer;
    let count = 0;
    const schedule = () => {
      if (count >= 10 || document.hidden) return;
      timer = setTimeout(() => {
        const index = Math.floor(Math.random() * messages.length);
        const position = positions[Math.floor(Math.random() * positions.length)];
        setNotification({ message: messages.splice(index, 1)[0], position });
        count++;
        timer = setTimeout(() => {
          setNotification(null);
          schedule();
        }, 3500);
      }, count === 0 ? 5000 : 15000);
    };
    const onVisibilityChange = () => {
      clearTimeout(timer);
      setNotification(null);
      schedule();
    };
    schedule();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [stopped]);

  return {
    currentToast: notification?.message,
    currentPosition: notification?.position,
    isVisible: !stopped && Boolean(notification),
    stopNotifications: () => setStopped(true),
  };
};

const Contact = () => {
  const [searchParams] = useSearchParams();
  const enquirySubject = {
    'ready-to-launch': 'Explore a ready-to-launch e-commerce store',
    'custom-ecommerce': 'Discuss a custom e-commerce project',
    'ecommerce-quote': 'Request an e-commerce quote',
    ecommerce: 'Discuss an e-commerce project',
  }[searchParams.get('topic')] || '';
  const [loading, setLoading] = useState(false);
  const { currentToast, isVisible, stopNotifications, currentPosition } = useCreativeNotifications();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    formData.append("access_key", "c006e100-1aca-40b1-b697-e3903efd1fd8");

    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (result.success) {
        toast.success("Message sent successfully! ✅", {
          position: "top-right",
          autoClose: 3000,
          theme: "dark",
        });
        e.target.reset();
      } else {
        toast.error("Failed to send message. Please try again.", {
          position: "top-right",
          autoClose: 3000,
          theme: "dark",
        });
      }
    } catch {
      toast.error("Something went wrong. Try again.", {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="route-page"
    >
      <ToastContainer />
      
      {/* Creative Notification System */}
      <CreativeToast 
        message={currentToast} 
        onClose={stopNotifications} 
        isVisible={isVisible}
        position={currentPosition}
      />
      
      <SectionHeading title="Contact">
        I’d love to hear from you—reach out for any opportunities or questions!
      </SectionHeading>
      <div className="contact-layout">
        <div className="contact-orb">
          <Orb hoverIntensity={0.5} rotateOnHover hue={0} forceHoverState={false} />
        </div>
        <div className="panel panel-pad">
          <h2 className="card-heading">Connect With Me <span aria-hidden="true">🚀</span></h2>
          <form onSubmit={handleSubmit} onFocus={stopNotifications} className="contact-form">
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Your Email"
              aria-label="Your Email"
              required
            />
            <input
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Your Name"
              aria-label="Your Name"
              required
            />
            <input
              type="text"
              name="subject"
              key={enquirySubject}
              defaultValue={enquirySubject}
              placeholder="Subject"
              aria-label="Subject"
              required
            />
            <textarea
              name="message"
              placeholder="Message"
              aria-label="Message"
              rows="4"
              required
            />

            <button
              type="submit"
              className="btn"
              disabled={loading}
            >
              {loading ? (
                <span className="inline-flex items-center justify-center">
                  <svg
                    className="w-5 h-5 animate-spin text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-40"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-90"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  Sending...
                </span>
              ) : (
                "Send"
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
