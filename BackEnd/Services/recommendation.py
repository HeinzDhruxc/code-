def generate_recommendation(result):

    if result["status"] == "healthy":
        return "Plant is healthy. Continue regular watering and sunlight exposure."

    elif result["status"] == "diseased":
        return "Disease detected. Apply organic fungicide and isolate plant."

    else:
        return "Unable to determine condition. Retake image."