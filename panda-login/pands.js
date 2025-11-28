document.addEventListener('DOMContentLoaded', () => {
    const pandaImage = document.getElementById('panda-image');
    const loginContainer = document.querySelector('.login-container');
    const passwordInput = document.getElementById('password');
    const toggleButton = document.getElementById('toggle-password');

    // --- 1. Cursor Tracking (Panda Head Follow) ---
    document.addEventListener('mousemove', (e) => {
        // Only track the cursor if the password is NOT revealed
        if (loginContainer.classList.contains('revealed')) {
            return; 
        }

        // Get the center of the panda image for reference
        const pandaRect = pandaImage.getBoundingClientRect();
        const pandaCenterX = pandaRect.left + pandaRect.width / 2;
        const pandaCenterY = pandaRect.top + pandaRect.height / 2;

        // Calculate the difference between cursor position and panda center
        const deltaX = e.clientX - pandaCenterX;
        
        // Adjust the intensity (sensitivity) of the rotation for a subtle effect
        const sensitivity = 0.05; 

        // Calculate rotation (yaw for left/right head turn)
        let yawRotation = deltaX * sensitivity;
        
        // Clamp the rotation to keep the movement subtle and realistic (e.g., max 15 degrees)
        yawRotation = Math.max(Math.min(yawRotation, 15), -15);

        // Apply the transformation
        pandaImage.style.transform = `rotateY(${yawRotation}deg)`;
    });


    // --- 2. Password Reveal (Panda Eyes Open) ---
    toggleButton.addEventListener('click', () => {
        // Check current input type
        const isPassword = passwordInput.getAttribute('type') === 'password';

        // Toggle the password input type
        const newType = isPassword ? 'text' : 'password';
        passwordInput.setAttribute('type', newType);

        // Update the button text
        toggleButton.textContent = isPassword ? 'Hide' : 'Reveal';

        // Toggle the 'revealed' class on the main container
        if (isPassword) {
            // Password is revealed (Panda removes hands, eyes open)
            loginContainer.classList.add('revealed');
        } else {
            // Password is hidden (Panda covers eyes again, starts following cursor)
            loginContainer.classList.remove('revealed');
            // Reset the panda's rotation after hiding
            pandaImage.style.transform = 'none';
        }
    });
});