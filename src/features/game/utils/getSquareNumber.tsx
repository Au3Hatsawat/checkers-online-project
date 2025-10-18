export const getSquareNumber = (row: number, col: number) => {
    const darkSquaresPerRow = 4;
    const number = Math.floor(row * darkSquaresPerRow + (col / 2)) + 1;
    return number;
}



