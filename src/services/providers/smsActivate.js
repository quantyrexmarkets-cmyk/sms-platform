import axios from 'axios';

class SMSActivateProvider {
  constructor() {
    this.name = 'sms-activate';
    this.baseUrl = 'https://api.sms-activate.org/stubs/handler_api.php';
  }

  // Mapping country names to SMS-Activate country codes
  getCountryId(countryName) {
    const map = {
      'usa': '187',
      'uk': '16',
      'nigeria': '19',
      'canada': '36',
      'germany': '43',
      'india': '22'
    };
    return map[countryName.toLowerCase()] || '187'; // default USA
  }

  // Mapping standard service names to SMS-Activate service codes
  getServiceCode(service) {
    const map = {
      'whatsapp': 'wa',
      'telegram': 'tg',
      'google': 'go',
      'openai': 'dr', // OpenAI code
      'tiktok': 'lf',
      'facebook': 'fb'
    };
    return map[service.toLowerCase()] || service;
  }

  // Buy Number: ?action=getNumber&service={code}&country={id}
  async buyNumber(service, country = 'usa') {
    const apiKey = process.env.SMS_ACTIVATE_API_KEY;
    const serviceCode = this.getServiceCode(service);
    const countryId = this.getCountryId(country);

    try {
      const url = `${this.baseUrl}?api_key=${apiKey}&action=getNumber&service=${serviceCode}&country=${countryId}`;
      const res = await axios.get(url, { timeout: 10000 });
      const raw = res.data.toString();

      // Response format: "ACCESS_NUMBER:$id:$number"
      if (raw.startsWith('ACCESS_NUMBER')) {
        const parts = raw.split(':');
        const orderId = parts[1];
        const phoneNumber = '+' + parts[2];

        return {
          success: true,
          provider: this.name,
          providerOrderId: orderId,
          phoneNumber: phoneNumber,
          service,
          country,
          cost: 0.40,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000)
        };
      }

      // Errors: NO_NUMBERS, NO_BALANCE, BAD_KEY
      return { success: false, provider: this.name, error: raw };
    } catch (err) {
      return { success: false, provider: this.name, error: err.message };
    }
  }

  // Check Status / OTP: ?action=getStatus&id={id}
  async checkStatus(orderId) {
    const apiKey = process.env.SMS_ACTIVATE_API_KEY;

    try {
      const url = `${this.baseUrl}?api_key=${apiKey}&action=getStatus&id=${orderId}`;
      const res = await axios.get(url);
      const raw = res.data.toString();

      // Statuses: STATUS_WAIT_CODE, STATUS_OK:$code, STATUS_CANCEL
      if (raw.startsWith('STATUS_OK')) {
        const smsCode = raw.split(':')[1];
        return {
          success: true,
          provider: this.name,
          status: 'RECEIVED',
          smsCode: smsCode,
          fullText: `Your code is ${smsCode}`
        };
      }

      if (raw === 'STATUS_WAIT_CODE') {
        return { success: true, provider: this.name, status: 'PENDING', smsCode: null };
      }

      if (raw === 'STATUS_CANCEL') {
        return { success: true, provider: this.name, status: 'CANCELED', smsCode: null };
      }

      return { success: true, provider: this.name, status: 'PENDING', raw };
    } catch (err) {
      return { success: false, provider: this.name, error: err.message };
    }
  }

  // Cancel Activation: ?action=setStatus&status=8&id={id}
  async cancelOrder(orderId) {
    const apiKey = process.env.SMS_ACTIVATE_API_KEY;
    try {
      const url = `${this.baseUrl}?api_key=${apiKey}&action=setStatus&status=8&id=${orderId}`;
      const res = await axios.get(url);
      return { success: true, provider: this.name, data: res.data };
    } catch (err) {
      return { success: false, provider: this.name, error: err.message };
    }
  }
}

export default new SMSActivateProvider();
