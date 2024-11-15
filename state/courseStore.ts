import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {persist, createJSONStorage} from 'zustand/middleware';
import {AxiosInstance} from 'axios';

interface CourseState {
  courses: any[];
  popularCourses: any[];
  suggestedCourses: any[];
  otherCourses: any[];
  hotCourses: any[];
  enrollmentCourses: any[];
  enrollmentOverview: any[];
  setCourses: (courses: any[]) => void;
  setEnrolledCourses: (course: any[]) => void;
  setCourseOverview: (course: any[]) => void;
  getCourses: (authAxios: AxiosInstance) => void;
  getEnrollmentInfo: (authAxios: AxiosInstance) => void;
}

const useCourseStore = create(
  persist<CourseState>(
    (set, get) => ({
      courses: [],
      popularCourses: [],
      suggestedCourses: [],
      enrollmentOverview: [],
      otherCourses: [],
      hotCourses: [],
      enrollmentCourses: [],
      setCourses: (courses: any) => {
        set({
          courses: [
            ...courses.POPULAR,
            ...courses.SUGGESTED,
            ...courses.OTHERS,
          ],
          popularCourses: courses.POPULAR,
          suggestedCourses: courses.SUGGESTED.reverse(),
          otherCourses: courses.OTHERS,
          hotCourses: courses.HOT,
        });
      },
      setEnrolledCourses: (course: any) => {
        set({
          enrollmentCourses: course,
        });
      },
      setCourseOverview: (course: any) => {
        set({
          enrollmentOverview: course,
        });
      },
      getCourses: async authAxios => {
        try {
          const response = await authAxios.get('/v1/course');
          if (response) {
            console.log('courses', response.data.data);
            get().setCourses(response.data.data);
          }
        } catch (error) {
          console.log('Error getting courses', error);
        }
      },
      getEnrollmentInfo: async authAxios => {
        try {
          const response = await authAxios.get('/v1/enrollment');
          if (response) {
            console.log('enrollment info', response.data.data);
            get().setEnrolledCourses(response.data.data);
          }
        } catch (error) {
          console.log('Error getting enrollment info', error);
        }
      },
    }),
    {
      name: 'course-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useCourseStore;
