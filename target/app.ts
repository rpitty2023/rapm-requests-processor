import { APIGatewayProxyResult, SQSEvent } from 'aws-lambda';

/**
 *
 * Event doc: https://docs.aws.amazon.com/apigateway/latest/developerguide/set-up-lambda-proxy-integrations.html#api-gateway-simple-proxy-for-lambda-input-format
 * @param {Object} event - API Gateway Lambda Proxy Input Format
 *
 * Return doc: https://docs.aws.amazon.com/apigateway/latest/developerguide/set-up-lambda-proxy-integrations.html
 * @returns {Object} object - API Gateway Lambda Proxy Output Format
 *
 */
interface Parameter {
    name: string;
    lastName: string;
    email: string;
    city: string;
}
async function fetchData(url: string): Promise<any> {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
}
export const lambdaHandler = async (event: SQSEvent): Promise<APIGatewayProxyResult> => {
    try {
        const message: string = event.Records ? event.Records[0].body : '';
        const apiKey = process.env.API_KEY;
        const parameters: Parameter = JSON.parse(message);
        if (parameters) {
            const uri = `https://api.weatherapi.com/v1/current.json?q=${parameters.city}&lang=es&key=${apiKey}`;
            const data = await fetchData(uri);
            if (data && data.current) {
                console.log(`temp_c: ${data.current.temp_c}`);
                console.log(`condition: ${data.current.condition.text}`);
            } else {
                console.log(`data: ${JSON.stringify(data)}`);
            }
            return {
                statusCode: 200,
                body: JSON.stringify({
                    message: 'Successfully processing Weather',
                }),
            };
        } else {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    message: 'Parameters is empty',
                }),
            };
        }
    } catch (err) {
        console.log(err);
        return {
            statusCode: 500,
            body: JSON.stringify({
                message: 'some error happened',
            }),
        };
    }
};
