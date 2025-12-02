import { APIGatewayProxyResult } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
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
    // Uncomment below to make actual API call

    // const response = await fetch(url);
    // if (!response.ok) {
    //     throw new Error(`HTTP error! status: ${response.status}`);
    // }
    // return response.json();

    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                current: {
                    last_updated_epoch: 1764599400,
                    last_updated: '2025-12-01 09:30',
                    temp_c: 27,
                    temp_f: 80.6,
                    is_day: 1,
                    condition: {
                        text: 'Parcialmente nublado',
                        icon: '//cdn.weatherapi.com/weather/64x64/day/116.png',
                        code: 1003,
                    },
                },
            });
        }, 2000);
    });
}
export const lambdaHandler = async (event: any): Promise<APIGatewayProxyResult> => {
    try {
        const message: string = event ? event[0].body : '';
        const apiKey = process.env.API_KEY;
        const parameters: Parameter = JSON.parse(message);
        let response: any = {};
        if (parameters) {
            const uri = `https://api.weatherapi.com/v1/current.json?q=${parameters.city}&lang=es&key=${apiKey}`;
            const data = await fetchData(uri);
            if (data && data.current) {
                response = { ...parameters, temp_c: data.current.temp_c, condition: data.current.condition.text };
            }
            return {
                statusCode: 200,
                body: JSON.stringify({
                    id: uuidv4(),
                    message: 'Successfully processing Weather',
                    response: response,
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
