export const openCourse = async ({
  STORAGE,
  authAxios,
  navigation,
  course,
  getEnrolledCourse,
  playVideo,
}) => {
  const courseData = await STORAGE.NON_SECURE.getObject(`course_${course._id}`);

  if (courseData && courseData._id) {
    navigation.navigate('course_details', {
      course: {
        ...courseData,
        ...course,
      },
      enrolled: getEnrolledCourse(course._id),
      autoplayVideo: playVideo,
    });
    return;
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
  }
};
