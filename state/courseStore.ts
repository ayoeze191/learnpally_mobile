import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {persist, createJSONStorage} from 'zustand/middleware';

interface CourseState {
  courses: any[];
  popularCourses: any[];
  suggestedCourses: any[];
  otherCourses: any[];
  enrollmentCourses: any[];
  setCourses: (courses: any[]) => void;
  setEnrolledCourses: (course: any[]) => void;
}

const useCourseStore = create(
  persist<CourseState>(
    set => ({
      courses: [],
      popularCourses: [],
      suggestedCourses: [],
      otherCourses: [],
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
        });
      },
      setEnrolledCourses: (course: any) => {
        set({
          enrollmentCourses: course,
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
