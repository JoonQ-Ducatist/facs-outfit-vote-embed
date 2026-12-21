const choices = document.querySelectorAll('.choice');
const result = document.getElementById('result');
choices.forEach(choice => {
  choice.addEventListener('click', () => {
    choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
    result.textContent = choice.dataset.feedback;
  });
});
