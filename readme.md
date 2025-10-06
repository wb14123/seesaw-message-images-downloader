# Download Seesaw Message Images

Seesaw can bulk download message history but it downloads the history as a PDF, which only has the first image for each of the messages. This Javascript can download all image attachments from [Seesaw](https://seesaw.com/) with its raw size. It's intended to be used within the browser after all the messages are loaded.

**WARNING**

**This Javascript code parses the HTML of Seesaw app. However, the HTML of the app can change anytime so that the script may not work anymore, or even cause data corruption. Use with your own judgement.**

## Usage

* Open [Seesaw web app](https://app.seesaw.me/).
* Go to the message conversation that you want to download. Scroll up until all messages are loaded.
* Open the inspector tool of the browser and go to the "Console" tab.
* Copy the content of `download-imgs.js` to the browser's console.
* Run `allimgs=await getAllImagesFromMessages()`. It will automatically click every image viewer and next buttons to get the URLs of all the images. By default it sleeps for 5 seconds to wait for new elements to load. You can change the code to make it wait shorter if wanted.
* Wait for the run above to finish. Then print `allimgs` by just typing `allimgs` in the console.
* Copy the output as a Json object and save it to a file. The Json object has these fields:
  * img: the image url.
  * timestamp: a string represents the time of the message.
  * idx: the index of the image in the same message.
* Then you can use your own method to download the URLs. Here is the bash command I use to download all the images (the Json object is saved to the file `all-img-list.json`):

```bash
jq -r '.[] | "\(.img)||||\(.timestamp)||||\(.idx)"' all-img-list.json | while IFS= read -r line; do
  url=$(echo "$line" | cut -d'|' -f1)
  timestamp=$(echo "$line" | cut -d'|' -f5)
  idx=$(echo "$line" | cut -d'|' -f9)
  formatted_date=$(date -d "${timestamp// at / }" +"%Y-%m-%d-%I-%M")
  wget -c -O "${formatted_date}_${idx}.jpeg" "$url"
done
```
