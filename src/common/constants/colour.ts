export const Colour = {
  White: '#FFFFFF',
  Red: '#FF5733',
  Orange: '#FFC300',
  Yellow: '#FFFF66',
  Green: '#CCFF99',
  Blue: '#6666FF',
  Purple: '#9966CC',
  Grey: '#999999',
} as const;

export type Colour = (typeof Colour)[keyof typeof Colour];
