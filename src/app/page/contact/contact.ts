import { Component } from '@angular/core';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {

  ngOnInit(): void {

    /* ── Scroll reveal ── */
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
          }
        }),
      { threshold: 0.1 }
    );

    document.querySelectorAll('.reveal').forEach((el) => {
      obs.observe(el);
    });

    /* ── Subject chips ── */
    document.querySelectorAll('.schip').forEach((chip) => {

      chip.addEventListener('click', () => {

        document
          .querySelectorAll('.schip')
          .forEach((c) => c.classList.remove('schip--active'));

        chip.classList.add('schip--active');

        const subjectInput =
          document.getElementById('subject') as HTMLInputElement;

        subjectInput.value =
          chip.getAttribute('data-val') || '';
      });
    });

    /* ── Char counter ── */
    const msgEl =
      document.getElementById('message') as HTMLTextAreaElement;

    msgEl.addEventListener('input', () => {

      const len = msgEl.value.length;

      const charCount =
        document.getElementById('charCount');

      if (charCount) {
        charCount.textContent =
          Math.min(len, 500).toString();
      }

      if (len > 500) {
        msgEl.value = msgEl.value.slice(0, 500);
      }
    });

    /* ── Form validation ── */
    const form =
      document.getElementById('contactForm');

    form?.addEventListener('submit', (e) => {

      e.preventDefault();

      let valid = true;

      const fields = [
        {
          id: 'fname',
          errId: 'fname-err',
          check: (v: string) => v.trim().length > 0
        },
        {
          id: 'lname',
          errId: 'lname-err',
          check: (v: string) => v.trim().length > 0
        },
        {
          id: 'email',
          errId: 'email-err',
          check: (v: string) =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
        },
        {
          id: 'role',
          errId: 'role-err',
          check: (v: string) => v !== ''
        },
        {
          id: 'subject',
          errId: 'subject-err',
          check: (v: string) => v.trim().length > 0
        },
        {
          id: 'message',
          errId: 'message-err',
          check: (v: string) => v.trim().length >= 10
        }
      ];

      fields.forEach((f) => {

        const el =
          document.getElementById(f.id) as HTMLInputElement;

        const err =
          document.getElementById(f.errId);

        if (!f.check(el.value)) {

          el.classList.add('form-input--error');

          err?.classList.add('form-error--show');

          valid = false;

        } else {

          el.classList.remove('form-input--error');

          err?.classList.remove('form-error--show');
        }
      });

      if (!valid) return;

      const btn =
        document.getElementById('submitBtn');

      btn?.classList.add('btn-submit--loading');

      setTimeout(() => {

        const formEl =
          document.getElementById('contactForm');

        const successEl =
          document.getElementById('formSuccess');

        if (formEl) {
          (formEl as HTMLElement).style.display = 'none';
        }

        successEl?.classList.add('form-success--show');

      }, 1200);
    });

    /* ── Reset button ── */
    const resetBtn =
      document.getElementById('resetBtn');

    resetBtn?.addEventListener('click', () => {

      const form =
        document.getElementById('contactForm') as HTMLFormElement;

      form.reset();

      const count =
        document.getElementById('charCount');

      if (count) {
        count.textContent = '0';
      }

      document
        .querySelectorAll('.schip')
        .forEach((c) =>
          c.classList.remove('schip--active')
        );

      (form as HTMLElement).style.display = 'block';

      document
        .getElementById('formSuccess')
        ?.classList.remove('form-success--show');

      document
        .getElementById('submitBtn')
        ?.classList.remove('btn-submit--loading');
    });

    /* ── Remove error while typing ── */
    document.querySelectorAll('.form-input').forEach((el) => {

      el.addEventListener('input', () => {

        el.classList.remove('form-input--error');

        const input =
          el as HTMLInputElement;

        const err =
          document.getElementById(input.id + '-err');

        err?.classList.remove('form-error--show');
      });
    });

  }
}