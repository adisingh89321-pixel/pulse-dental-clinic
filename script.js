/**
 * Pulse Dental Clinic - Client-side Interaction Script
 * Handled Features:
 *  - Sticky Header Shrink on Scroll
 *  - Mobile Hamburger Menu Toggle
 *  - Active Section Navigation Link Highlight on Scroll
 *  - Booking Modal Toggle & Service Pre-selection
 *  - WhatsApp Form Compilation & Redirect
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const header = document.getElementById('main-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  
  const modal = document.getElementById('appointment-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const openModalBtns = document.querySelectorAll('.open-modal-btn');
  const appointmentForm = document.getElementById('appointment-form');
  const serviceSelect = document.getElementById('dental-service');
  
  const sections = document.querySelectorAll('section[id]');
  const desktopNavLinks = document.querySelectorAll('#desktop-nav .nav-link');

  // ==========================================
  // 1. Sticky Header & Shrink Scroll Effect
  // ==========================================
  const handleHeaderScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('shrunk');
    } else {
      header.classList.remove('shrunk');
    }
  };
  
  window.addEventListener('scroll', handleHeaderScroll);
  handleHeaderScroll(); // Initial check on load

  // ==========================================
  // 2. Mobile Drawer Navigation Toggle
  // ==========================================
  const toggleMobileNav = () => {
    const isOpen = mobileNav.classList.contains('open');
    if (isOpen) {
      mobileNav.classList.remove('open');
      menuToggle.classList.remove('open');
      document.body.style.overflow = ''; // restore scroll
    } else {
      mobileNav.classList.add('open');
      menuToggle.classList.add('open');
      document.body.style.overflow = 'hidden'; // prevent scroll behind drawer
    }
  };

  menuToggle.addEventListener('click', toggleMobileNav);

  // Close drawer on click of mobile nav link
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      menuToggle.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // ==========================================
  // 3. Active Link Highlight on Scroll (Desktop)
  // ==========================================
  const highlightActiveSection = () => {
    const scrollY = window.scrollY;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      // Offset by header height (70px) + some buffer (30px)
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        desktopNavLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', highlightActiveSection);

  // ==========================================
  // 4. Booking Modal Logic & Pre-Selection
  // ==========================================
  const openModal = (serviceName = '') => {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden'; // prevent scrolling behind modal
    
    if (serviceName) {
      serviceSelect.value = serviceName;
    } else {
      serviceSelect.value = ''; // Reset to default placeholder
    }
  };

  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = ''; // restore scrolling
    appointmentForm.reset();
  };

  // Wire up all buttons that trigger modal
  openModalBtns.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Close mobile drawer if it's open
      mobileNav.classList.remove('open');
      menuToggle.classList.remove('open');
      
      // Extract service if it exists (from service cards)
      const service = button.getAttribute('data-service') || '';
      openModal(service);
    });
  });

  closeModalBtn.addEventListener('click', closeModal);

  // Close modal when clicking outside content area
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Handle ESC key to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });

  // ==========================================
  // 5. Form Submission & WhatsApp Redirect
  // ==========================================
  appointmentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Extract values
    const name = document.getElementById('patient-name').value.trim();
    const phone = document.getElementById('patient-phone').value.trim();
    const service = serviceSelect.value;
    const datetime = document.getElementById('appointment-date').value;
    const rawMessage = document.getElementById('patient-message').value.trim();

    // Basic Validation
    if (!name || !phone || !service || !datetime) {
      alert('Please fill in all required fields marked with *');
      return;
    }

    // Phone Format Validation (Indian 10-digit check)
    const phoneRegex = /^[6-9]\d{9}$/;
    const cleanPhone = phone.replace(/[\s-()]/g, '');
    if (!phoneRegex.test(cleanPhone)) {
      alert('Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    // Format Date & Time nicely
    const dateObj = new Date(datetime);
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: true 
    };
    const formattedDateTime = dateObj.toLocaleDateString('en-IN', options);

    // Build the WhatsApp message
    let whatsappMsg = `*Pulse Dental Clinic - Appointment Request*\n\n`;
    whatsappMsg += `👤 *Patient Name:* ${name}\n`;
    whatsappMsg += `📞 *Phone Number:* +91 ${cleanPhone}\n`;
    whatsappMsg += `🩺 *Selected Service:* ${service}\n`;
    whatsappMsg += `🗓️ *Preferred Slot:* ${formattedDateTime}\n`;
    
    if (rawMessage) {
      whatsappMsg += `✉️ *Patient Message:* "${rawMessage}"\n`;
    }
    
    whatsappMsg += `\n_Please confirm if this slot is available._`;

    // Encode text message
    const encodedMsg = encodeURIComponent(whatsappMsg);
    
    // Base WhatsApp API URL - clinic phone number is +91 92106 07473
    const whatsappUrl = `https://api.whatsapp.com/send?phone=919210607473&text=${encodedMsg}`;

    // Open WhatsApp in a new tab
    window.open(whatsappUrl, '_blank');

    // Close the modal and reset form
    closeModal();
  });
});
