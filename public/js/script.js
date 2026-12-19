// Toast messages

const toastIcons = {
  success: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  error: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>'
};

function showToast(message, type) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');

  toast.className = 'toast ' + type;
  toast.innerHTML = toastIcons[type] + '<span></span>';
  toast.querySelector('span').textContent = message;

  container.appendChild(toast);

  setTimeout(function () {
    toast.remove();
  }, 4000);
}

function saveMessageForNextPage(message, type) {
  sessionStorage.setItem(
    'flashMessage',
    JSON.stringify({ message: message, type: type })
  );
}

(function showSavedMessage() {
  const saved = sessionStorage.getItem('flashMessage');

  if (saved) {
    const data = JSON.parse(saved);
    showToast(data.message, data.type);
    sessionStorage.removeItem('flashMessage');
  }
})();

// Form validation

const validationRules = {
  full_name: function (value) {
    return value.length < 2
      ? 'Full name must be at least 2 characters.'
      : '';
  },

  email: function (value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ? ''
      : 'Please enter a valid email address.';
  },

  mobile: function (value) {
    return /^\+?[0-9]{10,15}$/.test(value)
      ? ''
      : 'Mobile number must contain 10 to 15 digits.';
  },

  course: function (value) {
    return value.length < 2 ? 'Course is required.' : '';
  },

  college_name: function (value) {
    return value.length < 2 ? 'College name is required.' : '';
  }
};

function validateField(input) {
  const rule = validationRules[input.name];
  const errorMessage = rule ? rule(input.value.trim()) : '';
  const errorElement = input.parentElement.querySelector('.field-error');

  errorElement.textContent = errorMessage;
  input.classList.toggle('invalid', errorMessage !== '');

  return errorMessage === '';
}

// Add and edit student form

const studentForm = document.getElementById('studentForm');

if (studentForm) {
  const inputs = studentForm.querySelectorAll('input');

  inputs.forEach(function (input) {
    input.addEventListener('blur', function () {
      validateField(input);
    });

    input.addEventListener('input', function () {
      if (input.classList.contains('invalid')) {
        validateField(input);
      }
    });
  });

  studentForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    let allValid = true;

    inputs.forEach(function (input) {
      if (!validateField(input)) {
        allValid = false;
      }
    });

    if (!allValid) {
      showToast('Please fix the errors in the form.', 'error');
      return;
    }

    const studentData = {};

    inputs.forEach(function (input) {
      studentData[input.name] = input.value.trim();
    });

    const isEditMode = studentForm.dataset.mode === 'edit';
    const url = isEditMode
      ? '/api/students/' + studentForm.dataset.id
      : '/api/students';

    const method = isEditMode ? 'PUT' : 'POST';

    const submitButton = document.getElementById('submitButton');
    submitButton.disabled = true;

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(studentData)
      });

      const result = await response.json();

      if (result.success) {
        saveMessageForNextPage(result.message, 'success');

        window.location.href = isEditMode
          ? '/students/' + studentForm.dataset.id
          : '/students';
      } else {
        showToast(result.message, 'error');
        submitButton.disabled = false;
      }
    } catch (error) {
      showToast('Could not reach the server. Is it running?', 'error');
      submitButton.disabled = false;
    }
  });
}

// Delete student confirmation

const deleteModal = document.getElementById('deleteModal');
const deleteModalText = document.getElementById('deleteModalText');

let studentToDelete = null;

document.addEventListener('click', function (event) {
  const button = event.target.closest('.delete-button');

  if (!button) return;

  studentToDelete = {
    id: button.dataset.id,
    name: button.dataset.name,
    redirect: button.dataset.redirect
  };

  deleteModalText.textContent =
    'Are you sure you want to delete "' +
    studentToDelete.name +
    '"? This action cannot be undone.';

  deleteModal.hidden = false;
});

function closeDeleteModal() {
  deleteModal.hidden = true;
  studentToDelete = null;
}

document.getElementById('cancelDeleteButton')
  .addEventListener('click', closeDeleteModal);

deleteModal.addEventListener('click', function (event) {
  if (event.target === deleteModal) {
    closeDeleteModal();
  }
});

document.getElementById('confirmDeleteButton')
  .addEventListener('click', async function () {
    if (!studentToDelete) return;

    const student = studentToDelete;

    try {
      const response = await fetch('/api/students/' + student.id, {
        method: 'DELETE'
      });

      const result = await response.json();

      closeDeleteModal();

      if (result.success) {
        if (student.redirect) {
          saveMessageForNextPage(result.message, 'success');
          window.location.href = student.redirect;
        } else {
          saveMessageForNextPage(result.message, 'success');
          window.location.reload();
        }
      } else {
        showToast(result.message, 'error');
      }
    } catch (error) {
      closeDeleteModal();
      showToast('Could not reach the server. Is it running?', 'error');
    }
  });

// Mobile sidebar

const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const menuButton = document.getElementById('menuButton');

function toggleSidebar() {
  sidebar.classList.toggle('open');
  sidebarOverlay.classList.toggle('show');
}

menuButton.addEventListener('click', toggleSidebar);
sidebarOverlay.addEventListener('click', toggleSidebar);