// Time in seconds for a drop from rest, ignoring air resistance.
const heightInput = document.getElementById('height');
const rows = document.querySelectorAll('#times > div');
const gravity = [9.81, 1.62, 3.71];

function updateTimes() {
  const metres = heightInput.valueAsNumber;
  document.getElementById('metres').value = metres + ' m';
  rows.forEach((row, index) => {
    const seconds = Math.sqrt(2 * metres / gravity[index]);
    row.querySelector('meter').value = seconds;
    row.querySelector('span').textContent = seconds.toFixed(2) + ' s';
  });
}

heightInput.addEventListener('input', updateTimes);
updateTimes();
