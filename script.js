const form = document.querySelector('form');
const fields = [...form.querySelectorAll('input,select,textarea')];
const today = new Date();
form.elements.dob.max = new Date(today - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
function update() {
    let count = 0;
    for (const field of fields) {
        field.setCustomValidity(field.value && !field.value.trim() ? 'Enter a value.' : '');
        if (field.validity.valid) count++;
    }
    document.querySelector('progress').value = count;
    document.querySelector('output').value = count + ' of 9 complete';
}
form.addEventListener('input', update);
form.addEventListener('reset', () => setTimeout(update));
if (window.jQuery) {
    $('input[name=usn]').on('change', function () {
        this.value = this.value.trim().toUpperCase();
        update();
    });
}
if (location.protocol === 'file:') {
    form.addEventListener('submit', event => {
        event.preventDefault();
        alert('Preview only. Start the PHP server to submit.');
    });
}
update();
