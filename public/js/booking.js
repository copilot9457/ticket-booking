(() => {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const quantitySelect = document.getElementById('quantity');
  const seatInputs = Array.from(form.querySelectorAll('input[name="seats"]'));
  const selectedSeatsEl = document.getElementById('selected-seats');
  const totalPriceEl = document.getElementById('total-price');
  const warningEl = document.getElementById('selection-warning');

  const ticketPrice = Number(form.dataset.ticketPrice || window.__ticketPrice || 0);

  const selectedSeats = new Set();

  const renderSummary = () => {
    if (selectedSeats.size === 0) {
      selectedSeatsEl.textContent = 'None';
    } else {
      selectedSeatsEl.textContent = Array.from(selectedSeats).join(', ');
    }
    totalPriceEl.textContent = (selectedSeats.size * ticketPrice).toString();
  };

  const showWarning = (message) => {
    if (!warningEl) return;
    warningEl.textContent = message || '';
    warningEl.style.display = message ? 'block' : 'none';
  };

  const enforceSeatLimit = (target) => {
    const limit = Number(quantitySelect.value);
    if (!limit) {
      target.checked = false;
      showWarning('Select how many tickets you need before choosing seats.');
      return false;
    }

    if (selectedSeats.size > limit) {
      target.checked = false;
      selectedSeats.delete(target.value);
      showWarning(`You can only choose ${limit} seat${limit > 1 ? 's' : ''}.`);
      return false;
    }

    if (selectedSeats.size === limit) {
      showWarning('');
    }
    return true;
  };

  seatInputs.forEach((input) => {
    input.addEventListener('change', (event) => {
      const { target } = event;
      if (target.checked) {
        selectedSeats.add(target.value);
      } else {
        selectedSeats.delete(target.value);
      }

      const seatLabel = target.closest('.seat');
      if (seatLabel) {
        seatLabel.classList.toggle('active', target.checked);
      }

      if (!enforceSeatLimit(target)) {
        return;
      }

      renderSummary();
    });
  });

  quantitySelect.addEventListener('change', () => {
    const limit = Number(quantitySelect.value);
    showWarning('');
    selectedSeats.clear();
    seatInputs.forEach((input) => {
      input.checked = false;
      if (input.disabled) return;
      input.closest('.seat').classList.remove('over-limit');
      input.closest('.seat').classList.remove('active');
    });
    if (limit) {
      warningEl.style.display = 'none';
    }
    renderSummary();
  });

  form.addEventListener('submit', (event) => {
    const limit = Number(quantitySelect.value);
    if (!limit || selectedSeats.size !== limit) {
      event.preventDefault();
      showWarning('Please pick seats matching the number of tickets.');
    }
  });
})();

