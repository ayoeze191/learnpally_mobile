import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {persist, createJSONStorage} from 'zustand/middleware';

interface CourseState {
  courses: any[];
  popularCourses: any[];
  suggestedCourses: any[];
  otherCourses: any[];
  setCourses: (courses: any[]) => void;
}

const useCourseStore = create(
  persist<CourseState>(
    set => ({
      courses: [],
      popularCourses: [],
      suggestedCourses: [],
      otherCourses: [],
      setCourses: (courses: any) => {
        set({
          courses: [
            ...courses.POPULAR,
            ...courses.SUGGESTED,
            ...courses.OTHERS,
          ],
          popularCourses: courses.POPULAR,
          suggestedCourses: courses.SUGGESTED,
          otherCourses: courses.OTHERS,
        });
      },
    }),
    {
      name: 'course-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useCourseStore;
