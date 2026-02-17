import emailjs from '@emailjs/browser';
import api from '../utils/api';

// Initialize EmailJS with public key
emailjs.init('TYkpV87eFwcA3xSTa');

class OTPService {
  // EmailJS configuration
  SERVICE_ID = 'service_g6goawj';
  TEMPLATE_ID = 'template_an3sfqk';
  PUBLIC_KEY = 'TYkpV87eFwcA3xSTa';

  // Generate OTP code
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send OTP via EmailJS from client side
  async sendOTP(email) {
    try {
      // Generate OTP
      const otp = this.generateOTP();
      
      console.log('Attempting to send OTP via EmailJS...');
      
      // Send via EmailJS from browser FIRST
      const emailResult = await emailjs.send(
        this.SERVICE_ID,
        this.TEMPLATE_ID,
        {
          email: email,
          otp_code: otp,
          from_name: 'EtherXPPT'
        },
        this.PUBLIC_KEY
      );
      
      console.log('✅ EmailJS response:', emailResult);
      
      // Store OTP in backend after successful email send
      await api.post('/api/auth/store-otp', { email, otp });
      
      console.log('📧 OTP sent successfully to:', email);
      return { success: true, message: 'OTP sent successfully to your email' };
    } catch (err) {
      console.error('❌ EmailJS send error:', err);
      console.error('Error details:', err.text || err.message);
      
      // Try to store OTP anyway for fallback
      try {
        const otp = this.generateOTP();
        await api.post('/api/auth/store-otp', { email, otp });
        console.log('\n========================================');
        console.log('📧 EMAIL FAILED - Use this OTP:', otp);
        console.log('========================================\n');
        return { success: true, message: `Email service error. OTP: ${otp}` };
      } catch (storeErr) {
        console.error('Failed to store OTP:', storeErr);
        return { success: false, message: 'Failed to send OTP. Please try again.' };
      }
    }
  }

  // Verify OTP from backend
  async verifyOTP(otp, email) {
    try {
      const response = await api.post('/api/auth/verify-otp', { email, otp });
      return { valid: response.data.verified || response.data.valid, message: 'OTP verified successfully' };
    } catch (err) {
      console.error('verifyOTP error', err);
      return { valid: false, message: err.response?.data?.message || 'Invalid OTP' };
    }
  }
}

export default new OTPService();
