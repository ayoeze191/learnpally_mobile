import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {persist, createJSONStorage} from 'zustand/middleware';
import {AxiosInstance} from 'axios';

interface CourseState {
  enrolledCoursesCount: number;
  totalPoints: number;
  referralCode: string;
  getProfile: (authAxios: AxiosInstance) => void;
}

const useProfileStore = create(
  persist<CourseState>(
    (set, get) => ({
      enrolledCoursesCount: 0,
      totalPoints: 0,
      referralCode: '',
      getProfile: async authAxios => {
        try {
          const response = await authAxios.get('/v1/user/profile');
          if (response) {
            const points = response.data.data.totalPoints;
            const enrolled = response.data.data.enrolledCount;
            set({
              totalPoints: points,
              enrolledCoursesCount: enrolled,
              referralCode: response.data.data.referralCode,
            });
          }
        } catch (error) {
          console.log('Error getting enrollment info', error);
        }
      },
    }),
    {
      name: 'profile-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useProfileStore;
