import { ICurrency } from '@/models/property';
import axios from 'axios';
import { GetExposedOtaRateParityAlertParams, GetExposedOtaRateParityAlertParamsSchema, RateParityAlert } from './types';

export class SystemService {
  public async validateOTP(params: { METHOD_NAME: string; OTP: string }) {
    const { data } = await axios.post('/Validate_Exposed_OTP', params);
    if (data.ExceptionMsg !== '') {
      throw new Error(data.ExceptionMsg);
    }
    return data;
  }
  public async resendOTP(params: { METHOD_NAME: string }) {
    const { data } = await axios.post('/Resend_Exposed_OTP', params);
    if (data.ExceptionMsg !== '') {
      throw new Error(data.ExceptionMsg);
    }
    return data;
  }
  public async checkOTPNecessity(params: { METHOD_NAME: string }) {
    const { data } = await axios.post('/Check_OTP_Necessity', params);
    return data;
  }
  public async getExposedCurrencies(): Promise<ICurrency[]> {
    const { data } = await axios.post('/Get_Exposed_Currencies', {});
    if (data.ExceptionMsg !== '') {
      throw new Error(data.ExceptionMsg);
    }
    return data.My_Result;
  }

  /** Google Hotels rate parity alert. Restricted to Superadmin (USER_TYPE_CODE '1') and MPO ('4'). */
  public async getExposedOtaRateParityAlert(params: GetExposedOtaRateParityAlertParams = {}): Promise<RateParityAlert> {
    const payload = GetExposedOtaRateParityAlertParamsSchema.parse(params);
    const { data } = await axios.post('/Get_Exposed_Ota_Rate_Parity_Alert', payload);
    if (data.ExceptionMsg !== '') {
      throw new Error(data.ExceptionMsg);
    }
    return data.My_Result;
  }
}
