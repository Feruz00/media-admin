const rules = {
  name: [
    {
      required: 'true',
      message: 'Please input name faculty',
      trigger: 'change',
    },
  ],
  description: [
    {
      required: 'true',
      message: 'Please input about faculty',
      trigger: 'change',
    },
  ],
  users: [
    {
      required: 'true',
      message: 'Please select users',
      trigger: 'change',
    },
  ],
}
export { rules }
