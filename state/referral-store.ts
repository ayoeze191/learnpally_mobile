import {AxiosInstance} from 'axios';
import {create} from 'zustand';

interface ReferralState {
  referralCode: string;
  referredBy: string;
  referredUsers: string;
  getReferralData: (authAxios: AxiosInstance) => void;
}

const useReferralStore = create<ReferralState>()(set => ({
  referralCode: '',
  referredBy: '',
  referredUsers: '',
  getReferralData: async authAxios => {
    try {
      const response = await authAxios.get('/v1/user/profile/referral');
      if (response) {
        set({
          referralCode: response.data.data.referralCode,
          referredBy: response.data.data.referredBy,
          referredUsers: response.data.data.referred,
        });
      }
    } catch (error) {
      console.log('Error getting referral data', error);
    }
  },
}));

export default useReferralStore;
