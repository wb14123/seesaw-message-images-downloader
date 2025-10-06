
// More aggressive click function
function forceClick(element) {
    // Try to focus first
    if (element.focus) {
        element.focus();
    }

    // Touch events for mobile
    const touchStartEvent = new TouchEvent('touchstart', {
        bubbles: true,
        cancelable: true,
        touches: [],
        targetTouches: [],
        changedTouches: []
    });
    element.dispatchEvent(touchStartEvent);

    const touchEndEvent = new TouchEvent('touchend', {
        bubbles: true,
        cancelable: true,
        touches: [],
        targetTouches: [],
        changedTouches: []
    });
    element.dispatchEvent(touchEndEvent);

    // Touch events for mobile
    const mouseClickEvent = new MouseEvent('click', {
        view: window,
        bubbles: true,
        cancelable: true,
        buttons: 1
    });
    element.dispatchEvent(mouseClickEvent);
}


async function getAllImagesFromMessages() {
    const allImageUrls = [];

    // Get all message bubbles
    const messageBubbles = document.querySelectorAll('[data-testid=":msg-bubble-container"]');
    console.log("message count", messageBubbles.length);

    let imgMsgCount = 0;

    for (const bubble of messageBubbles) {
        let imgIdx = 0;
        // Find the open modal button in this bubble
        const openModalButton = bubble.querySelector('[data-testid=":open-item-modal"]');

        if (!openModalButton) {
            // No image viewer in this message, skip
            continue;
        }
        imgMsgCount += 1;
        let timestamp = bubble.querySelector('[data-testid=":msg-bubble-timestamp"]').innerText;

        // Click to open the image viewer modal
        forceClick(openModalButton);
        await new Promise(resolve => setTimeout(resolve, 5000));

        // Find the modal dialog
        const feedItemDialog = document.querySelector('[data-testid=":feed-item-dialog"]');

        if (!feedItemDialog) {
            console.log("Failed to open modal for message");
            continue;
        }

        // Find the next button in the modal
        const nextButton = feedItemDialog.querySelector('[aria-label="next page"]');

        const seenUrls = new Set();
        let continueClicking = true;

        while (continueClicking) {
            imgIdx += 1;
            // Find the current image in the modal
            const imageContainer = feedItemDialog.querySelector('[data-testid^=":item-item_page."]');

            if (imageContainer) {
                const img = imageContainer.querySelector('img');

                if (img && img.src) {
                    console.log(img.src);
                    // Check if we've seen this URL before (means we've looped)
                    if (seenUrls.has(img.src)) {
                        continueClicking = false;
                        break;
                    }

                    // Add to our sets
                    seenUrls.add(img.src);
                    allImageUrls.push({"img": img.src, "timestamp": timestamp, "idx": imgIdx});
                }
            }

            // Click next button if we should continue
            if (continueClicking && nextButton) {
                forceClick(nextButton);
                await new Promise(resolve => setTimeout(resolve, 5000));
            } else {
                continueClicking = false;
            }
        }

        // Close the modal
        const closeButton = document.querySelector('[aria-label="Close Modal"]');
        if (closeButton) {
            forceClick(closeButton);
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    console.log("img message count", imgMsgCount);
    return allImageUrls;
}

// Usage:
// getAllImagesFromMessages().then(imageUrls => {
//   console.log(imageUrls);
// });