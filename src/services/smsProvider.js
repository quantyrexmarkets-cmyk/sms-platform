import axios from 'axios';

class SMSProviderService {
  constructor() {
    this.provider = process.env.SMS_PROVIDER || 'mock'; // 'mock' or '5sim' or 'sms-activate'
    this.apiKey = process.env.SMS_API_KEY || '';
    this.baseUrl = process.env.SMS_PROVIDER_URL || '';
  }

  /**
   * 1. Get available services and pricing
   */
  async getPrices(country = 'usa') {
    if (this.provider === 'mock') {
      return {
        success: true,
        data: {
          whatsapp: { cost: 0.50, count: 120 },
          telegram: { cost: 0.40, count: 85 },
          google: { cost: 0.30, count: 200 },
          facebook: { cost: 0.25, count: 150 },
          tiktok: { cost: 0.35, count: 90 },
          openai: { cost: 0.60, count: 40 }
        }
      };
    }

    // Example 5SIM implementation:
    if (this.provider === '5sim') {
      try {
        const response = await axios.get(`https://5sim.net/v1/guest/prices?country=${country}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` }
        });
        return { success: true, data: response.data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  }

  /**
   * 2. Buy/Rent a phone number for a specific service and country
   */
  async orderNumber(service = 'whatsapp', country = 'usa') {
    if (this.provider === 'mock') {
      const mockOrderId = 'ord_' + Math.random().toString(36).substring(2, 9);
      const mockPhone = '+1' + Math.floor(2000000000 + Math.random() * 8000000000);

      return {
        success: true,
        orderId: mockOrderId,
        phoneNumber: mockPhone,
        service,
        country,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 mins from now
      };
    }

    // Example 5SIM purchase:
    if (this.provider === '5sim') {
      try {
        const res = await axios.get(`https://5sim.net/v1/user/buy/activation/${country}/any/${service}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` }
        });
        return {
          success: true,
          orderId: res.data.id,
          phoneNumber: res.data.phone,
          service: res.data.product,
          country: res.data.country,
          expiresAt: new Date(res.data.expires)
        };
      } catch (error) {
        return { success: false, error: error.response?.data || error.message };
      }
    }
  }

  /**
   * 3. Check Order Status / Fetch Incoming OTP
   */
  async checkOrderStatus(orderId) {
    if (this.provider === 'mock') {
      // Simulate receiving an SMS after a short delay
      // Randomly decide if SMS arrived (70% chance for simulation)
      const simulatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

      return {
        success: true,
        orderId: orderId,
        status: 'RECEIVED', // 'PENDING', 'RECEIVED', 'CANCELED', 'TIMEOUT'
        smsCode: simulatedOtp,
        fullMessage: `Your verification code is ${simulatedOtp}`
      };
    }

    if (this.provider === '5sim') {
      try {
        const res = await axios.get(`https://5sim.net/v1/user/check/${orderId}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` }
        });
        
        const sms = res.data.sms && res.data.sms.length > 0 ? res.data.sms[0] : null;

        return {
          success: true,
          orderId: res.data.id,
          status: res.data.status, // 'RECEIVED', 'PENDING', 'CANCELED', 'TIMEOUT'
          smsCode: sms ? sms.code : null,
          fullMessage: sms ? sms.text : null
        };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  }

  /**
   * 4. Cancel Order / Refund
   */
  async cancelOrder(orderId) {
    if (this.provider === 'mock') {
      return { success: true, message: 'Order cancelled successfully (Mock).' };
    }

    if (this.provider === '5sim') {
      try {
        const res = await axios.get(`https://5sim.net/v1/user/cancel/${orderId}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` }
        });
        return { success: true, data: res.data };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
  }
}

export default new SMSProviderService();
