// Use the existing receipt, consent and conversion logic. Never send form text to analytics.
(function () {
    'use strict';
    var form = document.getElementById('quick-brief');
    if (!form || typeof window.designitSubmitLead !== 'function') return;
    var fields = form.querySelector('fieldset');
    var status = form.querySelector('[role="status"]');
    var locked = false;
    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (locked || !form.reportValidity()) return;
        var name = form.elements.fullName.value.trim();
        var email = form.elements.email.value.trim();
        var problem = form.elements.problem.value.trim();
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || problem.length < 10) {
            status.textContent = 'Enter your name, a valid email and at least 10 characters about the problem.';
            return;
        }
        locked = true;
        fields.disabled = true;
        status.textContent = 'Sending…';
        var receipt;
        try {
            receipt = await window.designitSubmitLead({
                fullName: name, email: email, description: problem,
                projectType: 'UX review', source: form.dataset.source
            });
        } catch (_) { receipt = 'uncertain'; }
        if (receipt === 'accepted') {
            form.reset();
            fields.hidden = true;
            status.textContent = 'Thank you. We received your brief and will follow up by email.';
        } else if (receipt === 'rejected' || receipt === 'busy') {
            locked = false;
            fields.disabled = false;
            status.textContent = 'Your brief was not sent. Check your connection and try again.';
        } else {
            status.textContent = 'Delivery is unconfirmed. Please contact contact@designit.co.in before resending.';
        }
    });
    form.hidden = false;
}());
