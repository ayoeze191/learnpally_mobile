export const greetings = (name: string) => {
  if (!name) {
    return 'Hello';
  }

  const firstName = name.split(' ')[0];

  const time = new Date().getHours();
  if (time < 12) {
    return `Good Morning ${firstName}`;
  } else if (time < 18) {
    return `Good Afternoon ${firstName}`;
  } else {
    return `Good Evening ${firstName}`;
  }
};
