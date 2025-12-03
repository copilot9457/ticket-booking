const DEFAULT_ROWS = 7;
const DEFAULT_COLUMNS = 10;

function generateSeatLabels(rows = DEFAULT_ROWS, columns = DEFAULT_COLUMNS) {
  const labels = [];
  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    const rowLetter = String.fromCharCode(65 + rowIndex);
    const rowSeats = [];
    for (let colIndex = 1; colIndex <= columns; colIndex += 1) {
      rowSeats.push(`${rowLetter}${colIndex}`);
    }
    labels.push(rowSeats);
  }
  return labels;
}

module.exports = {
  generateSeatLabels,
  DEFAULT_ROWS,
  DEFAULT_COLUMNS,
};

