export const getUserType = (type: number) => {
  if (type === 0) {
    return 'Admin';
  } else if (type === 1) {
    return 'Professor';
  } else {
    return 'Aluno';
  }
}