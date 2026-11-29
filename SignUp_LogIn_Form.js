import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";

const container = document.querySelector('.container');
const registerBtn = document.querySelector('.register-btn');
const loginBtn = document.querySelector('.login-btn');
const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');

registerBtn.addEventListener('click', () => {
    container.classList.add('active');
});

loginBtn.addEventListener('click', () => {
    container.classList.remove('active');
});

const loginStatus = document.querySelector('#login-status');
const registerStatus = document.querySelector('#register-status');
const resendButton = document.querySelector('#resend-confirmation');
const isConfigured = !SUPABASE_URL.includes('YOUR_') &&
    !SUPABASE_ANON_KEY.includes('YOUR_');

if (!isConfigured) {
    const setupMessage = 'Add your Supabase project URL and publishable key in supabase-config.js.';
    loginStatus.textContent = setupMessage;
    registerStatus.textContent = setupMessage;
    loginForm.querySelector('button[type="submit"]').disabled = true;
    registerForm.querySelector('button[type="submit"]').disabled = true;
} else {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const emailRedirectTo = new URL('./form.html', window.location.href).href;
    const callbackParams = new URLSearchParams(window.location.hash.slice(1));
    const callbackError = callbackParams.get('error_code') || callbackParams.get('error');

    if (callbackError) {
        loginStatus.textContent = 'The confirmation link has expired or was already used. Request a new email and open the latest link.';
        resendButton.hidden = false;
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (error) {
            loginStatus.textContent = error.message;
            return;
        }

        if (session) {
            window.location.replace('./index.html');
        }
    });

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const submitButton = loginForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        loginStatus.textContent = 'Signing in...';

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: document.querySelector('#login-email').value.trim(),
                password: document.querySelector('#login-password').value,
            });

            if (error) {
                throw error;
            }

            window.location.replace('./index.html');
        } catch (error) {
            loginStatus.textContent = error.message || 'Unable to sign in. Please try again.';
            if (error.code === 'email_not_confirmed') {
                resendButton.hidden = false;
            }
        } finally {
            submitButton.disabled = false;
        }
    });

    resendButton.addEventListener('click', async () => {
        const email = document.querySelector('#login-email').value.trim();
        if (!email) {
            loginStatus.textContent = 'Enter your email address first.';
            return;
        }

        resendButton.disabled = true;
        loginStatus.textContent = 'Sending a new confirmation email...';

        try {
            const { error } = await supabase.auth.resend({
                type: 'signup',
                email,
                options: { emailRedirectTo },
            });

            if (error) {
                throw error;
            }

            loginStatus.textContent = 'A new confirmation email has been sent. Use the latest email and link.';
        } catch (error) {
            loginStatus.textContent = error.message || 'Unable to resend the confirmation email.';
        } finally {
            resendButton.disabled = false;
        }
    });

    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const submitButton = registerForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        registerStatus.textContent = 'Creating your account...';

        try {
            const { data, error } = await supabase.auth.signUp({
                email: document.querySelector('#register-email').value.trim(),
                password: document.querySelector('#register-password').value,
                options: {
                    emailRedirectTo,
                    data: {
                        username: document.querySelector('#register-username').value.trim(),
                        role: document.querySelector('#register-role').value.trim(),
                    },
                },
            });

            if (error) {
                throw error;
            }

            if (data.session) {
                window.location.replace('./index.html');
            } else {
                registerStatus.textContent = 'Check your email to confirm your account, then sign in.';
            }
        } catch (error) {
            registerStatus.textContent = error.message || 'Unable to create your account. Please try again.';
        } finally {
            submitButton.disabled = false;
        }
    });
}