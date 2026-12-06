import axios from 'axios';

class FiveSimProvider {
  constructor() {
    this.name = '5sim';
    this.baseUrl = 'https://5sim.net/v1';
  }

  getHeaders() {
    const key = process.env.FIVESIM_API_KEY;
    return {
      'Authorization': `Bearer ${key}`,
      'Accept': 'application/json'
    };
  }

  // Buy Number: GET /v1/user/buy/activation/{country}/{operator}/{product}
  async buyNumber(service, country = 'usa', operator = 'any') {
    try {
      const url = `${this.baseUrl}/user/buy/activation/${country}/${operator}/${service}`;
      const res = await axios.get(url, { headers: this.getHeaders(), timeout: 10000 });

      if (!res.data || !res.data.id) {
        return { success: false, error: 'No numbers available on 5SIM' };
      }

      return {
        success: true,
        provider: this.name,
        providerOrderId: res.data.id.toString(),
        phoneNumber: res.data.phone,
        cost: res.data.price,
        service: res.data.product,
        country: res.data.country,
        expiresAt: new Date(res.data.expires)
      };
    } catch (err) {
      const errorMsg = err.response?.data || err.message;
      return { success: false, provider: this.name, error: errorMsg };
    }
  }

  // Check Status / OTP: GET /v1/user/check/{id}
  async checkStatus(orderId) {
    try {
      const url = `${this.baseUrl}/user/check/${orderId}`;
      const res = await axios.get(url, { headers: this.getHeaders() });
      const data = res.data;

      // Statuses: PENDING, RECEIVED, CANCELED, TIMEOUT, FINISHED
      const sms = data.sms && data.sms.length > 0 ? data.sms[0] : null;

      return {
        success: true,
        provider: this.name,
        status: data.status, // 'PENDING' or 'RECEIVED' or 'CANCELED'
        smsCode: sms ? sms.code : null,
        fullText: sms ? sms.text : null
      };
    } catch (err) {
      return { success: false, provider: this.name, error: err.message };
    }
  }

  // Cancel Activation: GET /v1/user/cancel/{id}
  async cancelOrder(orderId) {
    try {
      const url = `${this.baseUrl}/user/cancel/${orderId}`;
      const res = await axios.get(url, { headers: this.getHeaders() });
      return { success: true, provider: this.name, data: res.data };
    } catch (err) {
      return { success: false, provider: this.name, error: err.message };
    }
  }
}

export default new FiveSimProvider();
