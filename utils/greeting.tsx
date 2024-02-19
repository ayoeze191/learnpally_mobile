export const greetings = (name: string) => {
  if (!name) {
    return 'Hello';
  }

  const firstName = name.split(' ')[0];

  const time = new Date().getHours();
  if (time < 12) {
    return `Good morning ${firstName}`;
  } else if (time < 18) {
    return `Good afternoon ${firstName}`;
  } else {
    return `Good evening ${firstName}`;
  }
};
