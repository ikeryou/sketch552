declare module 'current-device' {
  const device: {
    mobile(): boolean;
    tablet(): boolean;
    android(): boolean;
    iphone(): boolean;
  };
  export default device;
}


