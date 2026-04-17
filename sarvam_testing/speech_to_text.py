import os
import json
import logging
from dotenv import load_dotenv
from sarvamai import SarvamAI

load_dotenv()

def speech_to_text(file_path: str, mode="translate", with_diarization=True, num_speakers=2) -> dict:
    api_key = os.getenv("SARVAM_API_KEY")
    if not api_key:
        raise ValueError("SARVAM_API_KEY environment variable is not set")

    client = SarvamAI(api_subscription_key=api_key)

    # Create batch job — change mode as needed
    job = client.speech_to_text_job.create_job(
        model="saaras:v3",
        mode=mode,
        language_code="unknown",
        with_diarization=with_diarization,
        num_speakers=num_speakers
    )

    # Upload and process files
    audio_paths = [file_path]
    job.upload_files(file_paths=audio_paths)
    job.start()

    logging.info("Job started, waiting for completion...")
    
    # Wait for completion
    job.wait_until_complete()

    # Check file-level results
    file_results = job.get_file_results()

    if not file_results['successful']:
        for f in file_results['failed']:
            logging.error(f"Failed to process {f['file_name']}: {f['error_message']}")
        raise Exception("Transcription job failed or no successful files returned.")

    # Download outputs to a temporary directory so we can read it
    temp_out_dir = "./temp_output"
    os.makedirs(temp_out_dir, exist_ok=True)
    job.download_outputs(output_dir=temp_out_dir)

    # Read the downloaded json file
    original_filename = os.path.basename(file_path)
    # The SDK usually downloads with .json appended
    output_filepath = os.path.join(temp_out_dir, f"{original_filename}.json")

    with open(output_filepath, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    # Clean up the output file
    try:
        if os.path.exists(output_filepath):
            os.remove(output_filepath)
            logging.info(f"Cleaned up output file: {output_filepath}")
    except Exception as e:
        logging.warning(f"Failed to clean up output file {output_filepath}: {e}")
        
    return data
