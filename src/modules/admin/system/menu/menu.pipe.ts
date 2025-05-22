import { PipeTransform } from "@nestjs/common";
import { Menu } from "./menu.entity";

export class ConvertMenuPipe implements PipeTransform {
    transform(value: Menu) {
        for (let key in value['meta']) {
            value['meta' + capitalize(key)] = value['meta'][key];
        }
        if (value['authCode']) {
            value['metaIgnoreAccess'] = false
        } else {
            value['metaIgnoreAccess'] = true
        }
        delete value['meta'];
        return value;
    }
}

function capitalize(str) {
    return str[0].toUpperCase() + str.slice(1);
}