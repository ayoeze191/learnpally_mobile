import {Platform} from 'react-native';

export const openCourse = async ({
  loader,
  STORAGE,
  authAxios,
  navigation,
  course,
  getEnrolledCourse,
  playVideo,
  mixpanel,
}) => {
  mixpanel.track('course_viewed', {
    course_id: course._id,
    course_title: course.title,
    course_organization: course.organization?.name,
    platform: Platform.OS,
  });

  // const courseData = await STORAGE.NON_SECURE.getObject(`course_${course._id}`);

  // if (courseData && courseData._id) {
  //   navigation.navigate('course_details', {
  //     course: {
  //       ...courseData,
  //       ...course,
  //     },
  //     enrolled: getEnrolledCourse(course._id),
  //     autoplayVideo: playVideo,
  //   });
  //   return;
  // }

  if (loader) {
    loader.toggle();
  }

  const req = await authAxios?.get(`/v1/course/${course._id}`);

  if (req) {
    STORAGE.NON_SECURE.storeObject(`course_${course._id}`, req?.data.data);
    navigation.navigate('course_details', {
      course: {
        ...req.data.data,
        ...course,
      },
      enrolled: getEnrolledCourse(course._id),
      autoplayVideo: playVideo,
    });

    if (loader) {
      loader.toggle();
    }
  }
};
