/* ========================================
   CONTACT FORM - SUPABASE + EMAILJS
   Receives emails in your Gmail inbox!
   ======================================== */

// ====== EMAILJS CONFIGURATION ======
// ✅ Your EmailJS credentials configured and ready!
const EMAILJS_SERVICE_ID = 'service_qqxd1nl';     // Your Gmail service
const EMAILJS_TEMPLATE_ID = 'template_gm91wwj';   // Your email template
const EMAILJS_PUBLIC_KEY = 'NK1uywQpgTBYcabTg';   // Your public key

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

// ====== CONTACT FORM HANDLER ======
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const submitBtn = this.querySelector('.btn-submit');
    const originalText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading">Sending...</span>';
    
    // Get form values
    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      subject: document.getElementById('subject').value,
      message: document.getElementById('message').value,
      timestamp: new Date().toISOString()
    };
    
    try {
      // Send email via EmailJS (PRIMARY)
      await sendEmail(formData);
      
      // Also save to Supabase (BACKUP)
      await sendToSupabase(formData);
      
      // Success message
      showNotification('✓ Message sent successfully! I\'ll get back to you soon.', 'success');
      
      submitBtn.innerHTML = '✓ Sent Message';
      submitBtn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
      
      this.reset();
      
      // Keep the button in "Sent Message" state for 4 seconds
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
      }, 4000);
      
    } catch (error) {
      console.error('Error sending message:', error);
      showNotification('✕ Failed to send. Please email me directly at mdazhark735@gmail.com', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = '✕ Error!';
      submitBtn.style.background = '#ef4444';
      
      setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
      }, 4000);
    }
  });
}

// Function to send email via EmailJS
async function sendEmail(data) {
  const templateParams = {
    from_name: data.name,
    from_email: data.email,
    subject: data.subject,
    message: data.message,
    received_at: new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  };
  
  const response = await emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    templateParams
  );
  
  if (response.status !== 200) {
    throw new Error('Failed to send email via EmailJS');
  }
  
  console.log('Email sent successfully!', response);
}

// Function to send data to Supabase (backup)
async function sendToSupabase(data) {
  const SUPABASE_URL = 'https://tqkddyhtxgizthyezgdu.supabase.co';
  const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY_HERE';
  
  const response = await fetch(`${SUPABASE_URL}/rest/v1/contact_messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      received_at: data.timestamp,
      status: 'unread'
    })
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    console.error('Supabase error:', errorData);
  }
}

// Function to show notification
function showNotification(message, type) {
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();
  
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <p>${message}</p>
    </div>
  `;
  
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    padding: 16px 24px;
    border-radius: 8px;
    background: ${type === 'success' ? '#10b981' : '#ef4444'};
    color: white;
    z-index: 10000;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    font-weight: 500;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

// Add animation styles for notifications
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
  .notification-content {
    display: flex;
    align-items: center;
  }
  .notification-content p {
    margin: 0;
    font-size: 0.9rem;
  }
`;
document.head.appendChild(notificationStyle);
